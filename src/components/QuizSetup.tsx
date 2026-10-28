import { useEffect, useState } from 'react';
import type { AppApi } from '../useAppData';
import type { QuestionType, QuizMode, Session, Word } from '../types';
import { QUESTION_TYPES, QUESTION_TYPE_LABEL, type VocabQuestionType } from '../types';
import { QuestionTypePicker } from './QuestionTypePicker';
import { generatePractice, generateQuiz, latestWrongAttempts, type GeneratedSet } from '../lib/quizGen';
import { REVIEW_PRESELECT, defaultSelection, reviewReason, sourcePool, type QuizSource } from '../lib/quizSource';
import { createSession, scoreOf } from '../lib/session';
import { isDue } from '../lib/srs';
import { dueWords } from '../lib/dueLabel';
import { matchesSearch } from '../lib/words';
import { groupByDay } from '../lib/groupByDay';
import { hasContent } from '../lib/aiContent';
import { fetchAiStatus, generateDrafts, type AiFailure, type AiStatus } from '../ai/client';

export type { QuizSource };

const REASON_LABEL = { due: 'đến hạn', weak: 'hay sai', new: 'mới' } as const;

const SOURCE_LABEL: Record<QuizSource, string> = {
  review: 'Ôn tập thông minh (đến hạn + hay sai, rồi từ mới)',
  due: 'Chỉ các từ đang đến hạn ôn',
  new: 'Chỉ từ mới',
  all: 'Tất cả từ',
  favorites: 'Từ yêu thích',
  manual: 'Tự chọn từ',
  wrong: 'Luyện lại các câu đã làm sai',
};

interface Props {
  api: AppApi;
  preset?: QuizSource;
  onStart: (s: Session) => void;
  onResume: (id: string) => void;
  onEditWord: (id: string) => void;
}

export function QuizSetup({ api, preset, onStart, onResume, onEditWord }: Props) {
  const { words: allWords, attempts, sessions } = api.data;
  // Chỉ các từ đã có nội dung (đã tạo/nhập đủ nghĩa và ví dụ) mới xuất hiện để luyện tập.
  const words = allWords.filter(hasContent);
  const initialSource = preset ?? 'manual';
  const [source, setSource] = useState<QuizSource>(initialSource);
  const [mode, setMode] = useState<QuizMode>('jlpt');
  const [types, setTypes] = useState<Set<VocabQuestionType>>(new Set(QUESTION_TYPES));
  const [chosen, setChosen] = useState<Set<string>>(() =>
    defaultSelection(initialSource, sourcePool(initialSource, words, new Date(), attempts)),
  );
  const [generated, setGenerated] = useState<{ set: GeneratedSet; wordCount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  // Chỉ hiện các từ đang đến hạn ôn để chọn nhanh những từ muốn ôn ngay.
  const [dueOnly, setDueOnly] = useState(false);
  // Sửa nhanh các câu bị bỏ qua bằng AI ngay tại màn xem trước.
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [fixBusy, setFixBusy] = useState(false);
  const [fixDrafts, setFixDrafts] = useState<Word[]>([]);
  const [fixFailures, setFixFailures] = useState<AiFailure[]>([]);
  const [fixFatal, setFixFatal] = useState<string | null>(null);
  const [regen, setRegen] = useState(false);
  const aiReady = !!aiStatus?.configured;
  // Mọi nguồn (trừ "câu đã sai") đều hiện toàn bộ từ của nguồn đó để người học xem và chọn.
  const pool = sourcePool(source, words, new Date(), attempts);
  // Nguồn "câu đã sai": các loại câu mà lần làm gần nhất vẫn sai, theo từng từ.
  const wrongTypes = new Map<string, QuestionType[]>();
  for (const a of latestWrongAttempts(attempts)) wrongTypes.set(a.wordId, [...(wrongTypes.get(a.wordId) ?? []), a.type]);
  const visibleWords = pool.filter((w) => (!dueOnly || isDue(w.srs, new Date())) && matchesSearch(w, filter));

  useEffect(() => {
    let alive = true;
    void fetchAiStatus().then((s) => alive && setAiStatus(s));
    return () => {
      alive = false;
    };
  }, []);

  const fixWithAi = async (wordIds: string[]) => {
    const ids = new Set(wordIds);
    const targets = allWords.filter((w) => ids.has(w.id));
    if (targets.length === 0 || fixBusy) return;
    const ok = window.confirm(
      `Tạo lại nội dung của ${targets.length} từ bằng AI để bổ sung phần còn thiếu? Bạn sẽ xem bản nháp trước; nội dung hiện có chỉ bị thay khi bạn lưu. Lịch sử và thống kê ôn tập được giữ nguyên.`,
    );
    if (!ok) return;
    setFixBusy(true);
    setFixFatal(null);
    setFixFailures([]);
    const out = await generateDrafts(targets);
    setFixDrafts((cur) => [...cur.filter((d) => !out.drafts.some((n) => n.id === d.id)), ...out.drafts]);
    setFixFailures(out.failures);
    setFixFatal(out.fatal ?? null);
    setFixBusy(false);
  };

  const saveFixDrafts = () => {
    void api.upsertWords(fixDrafts);
    setFixDrafts([]);
    setRegen(true); // tạo lại bản xem trước sau khi dữ liệu đã cập nhật
  };

  useEffect(() => {
    if (regen) {
      setRegen(false);
      generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regen, allWords]);

  const active = sessions
    .filter((s) => s.status === 'active')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const generate = () => {
    setError(null);
    const now = new Date();
    const ctx = { allWords, mode, rng: Math.random };
    let selected: Word[] = [];
    let set: GeneratedSet;
    if (source === 'wrong') {
      // Chỉ các câu sai của những từ đã tick, thuộc các loại câu đang bật.
      const picked = attempts.filter((a) => chosen.has(a.wordId) && (types as Set<string>).has(a.type));
      set = generatePractice(picked, words, ctx, Number.MAX_SAFE_INTEGER);
      selected = words.filter((w) => set.questions.some((q) => q.wordId === w.id));
    } else {
      selected = sourcePool(source, words, now).filter((w) => chosen.has(w.id));
      set = generateQuiz(selected, ctx, QUESTION_TYPES.filter((t) => types.has(t)));
    }
    if (selected.length === 0) {
      setGenerated(null);
      setError(
        source === 'wrong' && pool.length === 0
          ? 'Chưa có câu nào làm sai gần đây để luyện lại.'
          : source === 'wrong' && chosen.size > 0
            ? 'Các từ đã tick không còn câu sai thuộc loại câu đang bật. Hãy bật thêm loại câu hoặc tick từ khác.'
            : pool.length === 0
            ? source === 'due'
              ? 'Hiện chưa có từ nào đến hạn ôn. Thử lại sau, hoặc chọn "Ôn tập thông minh".'
              : 'Không có từ nào thuộc nguồn này. Hãy thêm từ hoặc đổi nguồn từ.'
            : 'Hãy tick ít nhất một từ trong danh sách.',
      );
      return;
    }
    setGenerated({ set, wordCount: selected.length });
  };

  // Đi từ nút ở Tổng quan (Ôn tập / Luyện lại câu sai / Từ mới): tự tạo bản xem trước ngay.
  useEffect(() => {
    if (preset) generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleWords = (items: Word[], on: boolean) => {
    const n = new Set(chosen);
    items.forEach((w) => (on ? n.add(w.id) : n.delete(w.id)));
    setChosen(n);
    setGenerated(null);
  };

  const renderItem = (w: Word) => {
    const now = new Date();
    const reason = source === 'review' ? reviewReason(w, now) : source !== 'wrong' && isDue(w.srs, now) ? 'due' : null;
    return (
      <li key={w.id}>
        <label className="inline">
          <input type="checkbox" checked={chosen.has(w.id)} onChange={(e) => toggleWords([w], e.target.checked)} />
          <span className="jp">{w.text}</span> <span className="muted">{w.meaning}</span>
          {reason && <span className={`due-badge ${reason}`}>{REASON_LABEL[reason]}</span>}
          {reason === 'weak' && <span className="muted small"> (sai {w.srs.incorrectCount} lần)</span>}
          {source === 'wrong' && (
            <span className="muted small"> · câu sai: {(wrongTypes.get(w.id) ?? []).map((t) => QUESTION_TYPE_LABEL[t]).join(', ')}</span>
          )}
        </label>
      </li>
    );
  };

  const start = () => {
    if (!generated || generated.set.questions.length === 0) return;
    onStart(createSession(generated.set.questions, generated.set.skipped, mode));
  };

  return (
    <div className="stack">
      {active.length > 0 && (
        <section className="card">
          <h2>Phiên đang dở</h2>
          <ul className="plain">
            {active.map((s) => {
              const sc = scoreOf(s);
              return (
                <li key={s.id} className="row between">
                  <span>
                    {new Date(s.createdAt).toLocaleString('vi-VN')} — {s.seen}/{sc.total} câu · đúng {sc.correct}
                  </span>
                  <span className="row">
                    <button className="primary" onClick={() => onResume(s.id)}>Tiếp tục</button>
                    <button
                      onClick={() => {
                        if (window.confirm('Bỏ phiên này? Kết quả các câu đã làm vẫn được giữ trong lịch sử.')) {
                          void api.saveSession({ ...s, status: 'abandoned', updatedAt: new Date().toISOString() });
                        }
                      }}
                    >
                      Bỏ phiên
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>Tạo bài luyện tập mới</h2>
        {words.length === 0 ? (
          <p className="empty">
            Chưa có từ nào đã tạo nội dung. Vào tab "Từ vựng" để thêm từ, tạo nội dung bằng AI hoặc nhập thủ công (nghĩa, cách đọc, ví dụ).
          </p>
        ) : (
          <>
            <div className="grid2">
              <label>
                Chế độ
                <select value={mode} onChange={(e) => setMode(e.target.value as QuizMode)}>
                  <option value="jlpt">JLPT N2 (kiểu đề thi)</option>
                  <option value="practical">Thực dụng (câu và tình huống thực tế)</option>
                </select>
              </label>
              <label>
                Nguồn từ
                <select value={source} onChange={(e) => {
                    const next = e.target.value as QuizSource;
                    setSource(next);
                    setChosen(defaultSelection(next, sourcePool(next, words, new Date(), attempts)));
                    setDueOnly(false);
                    setFilter('');
                    setGenerated(null);
                  }}>
                  {(Object.keys(SOURCE_LABEL) as QuizSource[]).map((s) => (
                    <option key={s} value={s}>
                      {SOURCE_LABEL[s]}
                      {s === 'due' ? ` (${dueWords(words, new Date()).length})` : ''}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <QuestionTypePicker
              all={QUESTION_TYPES}
              selected={types}
              onChange={(n) => {
                setTypes(n);
                setGenerated(null);
              }}
            />
            {pool.length > 0 && (
              <div>
                <div className="row">
                  <input
                    type="search"
                    placeholder="Tìm trong các từ đã có nội dung…"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    aria-label="Tìm từ để chọn"
                  />
                </div>
                <div className="row">
                  {source === 'manual' && (
                  <button
                    className="primary"
                    disabled={dueWords(words, new Date()).length === 0}
                    title="Chọn các từ đang đến hạn ôn theo lịch FSRS"
                    onClick={() => {
                      setChosen(new Set(dueWords(words, new Date()).map((w) => w.id)));
                      setDueOnly(true);
                      setFilter('');
                      setGenerated(null);
                    }}
                  >
                    Chọn từ đến hạn ôn ({dueWords(words, new Date()).length})
                  </button>
                  )}
                  <button onClick={() => { setChosen(new Set(visibleWords.map((w) => w.id))); setGenerated(null); }}>
                    Chọn tất cả{dueOnly ? ` (${visibleWords.length} từ đến hạn)` : ''}
                  </button>
                  <button onClick={() => { setChosen(new Set()); setGenerated(null); }}>Bỏ chọn</button>
                  <span className="muted small">Đã chọn {chosen.size}/{pool.length} từ</span>
                </div>
                {dueOnly && (
                  <p className="notice">
                    Đang chỉ hiện {visibleWords.length} từ đến hạn ôn. Bỏ tick những từ chưa muốn ôn.{' '}
                    <button className="link" onClick={() => setDueOnly(false)}>Hiện tất cả {words.length} từ</button>
                  </p>
                )}
              </div>
            )}
            {pool.length > 0 && (
              <div className="check-list">
                {source === 'review' || source === 'wrong' ? (
                  <ul className="plain">{visibleWords.map(renderItem)}</ul>
                ) : (
                  groupByDay(visibleWords).map((group) => (
                    <div key={group.day} className="day-group">
                      <label className="inline day-head">
                        <input
                          type="checkbox"
                          checked={group.items.every((w) => chosen.has(w.id))}
                          onChange={(e) => toggleWords(group.items, e.target.checked)}
                        />
                        <strong>{group.label}</strong>{' '}
                        <span className="muted small">
                          · {group.items.length} từ (chọn cả ngày)
                          {group.items.some((w) => isDue(w.srs, new Date())) &&
                            ` · ${group.items.filter((w) => isDue(w.srs, new Date())).length} đến hạn ôn`}
                        </span>
                      </label>
                      <ul className="plain">{group.items.map(renderItem)}</ul>
                    </div>
                  ))
                )}
              </div>
            )}
            {source === 'review' && pool.length > 0 && (
              <p className="muted small">
                Thứ tự ưu tiên: từ đến hạn → từ hay sai chưa thuộc → từ mới. Đã tick sẵn {Math.min(REVIEW_PRESELECT, pool.length)} từ đầu; bạn có thể tick thêm hoặc bỏ bớt.
              </p>
            )}
            {source === 'new' && pool.length > REVIEW_PRESELECT && (
              <p className="muted small">Đã tick sẵn {REVIEW_PRESELECT}/{pool.length} từ mới để bài không quá dài; bạn có thể tick thêm hoặc bấm "Chọn tất cả".</p>
            )}
            {source === 'all' && (
              <p className="muted small">Chưa tick sẵn từ nào để tránh bài quá dài; hãy tick các từ muốn ôn hoặc bấm "Chọn tất cả".</p>
            )}
            <div className="row">
              <button className="primary" onClick={generate}>{generated ? 'Tạo lại (xáo trộn mới)' : 'Tạo bộ câu hỏi'}</button>
            </div>
            {error && <p role="alert" className="error">{error}</p>}
          </>
        )}
      </section>

      {generated && (
        <section className="card" aria-live="polite">
          <h2>Xem trước</h2>
          <p>
            <strong>{generated.set.questions.length}</strong> câu hỏi từ <strong>{generated.wordCount}</strong> từ, được trộn lẫn trong một bài.
          </p>
          {generated.set.skipped.length > 0 && (
            <>
              <h3>Câu hỏi không tạo được ({generated.set.skipped.length})</h3>
              <p className="muted small">Để tránh bịa thông tin, các câu này được bỏ qua. Bạn có thể bổ sung dữ liệu rồi bấm "Tạo lại".</p>
              {(() => {
                const fixableIds = [...new Set(generated.set.skipped.filter((s) => s.fixable !== false).map((s) => s.wordId))];
                if (fixableIds.length === 0) return null;
                return aiReady ? (
                  <div className="row">
                    <button className="primary" disabled={fixBusy} onClick={() => void fixWithAi(fixableIds)}>
                      {fixBusy ? 'Đang tạo bằng AI…' : `Sửa tất cả bằng AI (${fixableIds.length} từ)`}
                    </button>
                  </div>
                ) : (
                  <p className="muted small">
                    Muốn AI tự bổ sung phần còn thiếu? Chạy máy chủ AI và cấu hình khóa (xem README); hiện bạn vẫn có thể sửa tay.
                  </p>
                );
              })()}
              <ul className="plain small">
                {generated.set.skipped.map((s, i) => (
                  <li key={i}>
                    <span className="jp">{s.wordText}</span> — {QUESTION_TYPE_LABEL[s.type]}: {s.reason}{' '}
                    {aiReady && s.fixable !== false && (
                      <>
                        <button className="link" disabled={fixBusy} onClick={() => void fixWithAi([s.wordId])}>Sửa bằng AI</button>
                        {' · '}
                      </>
                    )}
                    <button className="link" onClick={() => onEditWord(s.wordId)}>Sửa từ</button>
                  </li>
                ))}
              </ul>
              {fixFatal && <p role="alert" className="error">{fixFatal}</p>}
              {fixFailures.length > 0 && !fixFatal && (
                <ul className="plain small error">
                  {fixFailures.map((f) => (
                    <li key={f.wordId}>
                      <span className="jp">{f.wordText}</span>: {f.errors.slice(0, 2).join(' ')}
                    </li>
                  ))}
                </ul>
              )}
              {fixDrafts.length > 0 && (
                <div className="notice">
                  <strong>Bản nháp AI cho {fixDrafts.length} từ</strong> (nội dung hiện có chỉ bị thay khi bạn lưu):
                  <ul className="plain small">
                    {fixDrafts.map((d) => (
                      <li key={d.id}>
                        <span className="jp big">{d.text}</span> <span className="jp muted">{d.reading}</span> — {d.meaning}
                        {d.senses && d.senses.length > 0 ? ` (+${d.senses.length} nghĩa)` : ''}
                        <div className="jp muted">{d.example.ja}</div>
                      </li>
                    ))}
                  </ul>
                  <div className="row">
                    <button className="primary" onClick={saveFixDrafts}>Lưu bản nháp và tạo lại bộ câu hỏi</button>
                    <button onClick={() => setFixDrafts([])}>Bỏ bản nháp</button>
                  </div>
                  <p className="muted small">Muốn chỉnh từng từ trước khi lưu: bấm "Sửa từ" ở tab Từ vựng sau khi lưu.</p>
                </div>
              )}
            </>
          )}
          {generated.set.questions.length === 0 ? (
            <p className="error">Không tạo được câu hỏi nào. Hãy bổ sung nghĩa, cách đọc, ví dụ và đáp án nhiễu cho từ.</p>
          ) : (
            <div className="row">
              <button className="primary" onClick={start}>Bắt đầu ({generated.set.questions.length} câu)</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
