import { useEffect, useState } from 'react';
import type { AppApi } from '../useAppData';
import type { QuizMode, Session, Word } from '../types';
import { QUESTION_TYPES, QUESTION_TYPE_LABEL, type VocabQuestionType } from '../types';
import { QuestionTypePicker } from './QuestionTypePicker';
import { generatePractice, generateQuiz, type GeneratedSet } from '../lib/quizGen';
import { pickReviewWords, pickWeakWords } from '../lib/review';
import { createSession, scoreOf } from '../lib/session';
import { isDue, wordStatus } from '../lib/srs';
import { dueWords } from '../lib/dueLabel';
import { matchesSearch } from '../lib/words';
import { groupByDay } from '../lib/groupByDay';
import { hasContent } from '../lib/aiContent';
import { fetchAiStatus, generateDrafts, type AiFailure, type AiStatus } from '../ai/client';

export type QuizSource = 'review' | 'due' | 'new' | 'all' | 'favorites' | 'manual' | 'wrong';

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
  const [source, setSource] = useState<QuizSource>(preset ?? 'manual');
  const [mode, setMode] = useState<QuizMode>('jlpt');
  const [types, setTypes] = useState<Set<VocabQuestionType>>(new Set(QUESTION_TYPES));
  const [max, setMax] = useState(6);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [generated, setGenerated] = useState<{ set: GeneratedSet; wordCount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  // Sửa nhanh các câu bị bỏ qua bằng AI ngay tại màn xem trước.
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [fixBusy, setFixBusy] = useState(false);
  const [fixDrafts, setFixDrafts] = useState<Word[]>([]);
  const [fixFailures, setFixFailures] = useState<AiFailure[]>([]);
  const [fixFatal, setFixFatal] = useState<string | null>(null);
  const [regen, setRegen] = useState(false);
  const aiReady = !!aiStatus?.configured;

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
    const limit = Math.max(1, Math.min(20, Math.floor(max) || 1));
    let selected: Word[] = [];
    let set: GeneratedSet;
    if (source === 'wrong') {
      set = generatePractice(attempts.filter((a) => (types as Set<string>).has(a.type)), words, ctx, limit * 5);
      selected = words.filter((w) => set.questions.some((q) => q.wordId === w.id));
    } else {
      if (source === 'review') selected = pickReviewWords(words, now, limit, Math.random);
      else if (source === 'due') selected = dueWords(words, now).slice(0, limit);
      else if (source === 'new') selected = words.filter((w) => wordStatus(w.srs, now) === 'new').slice(0, limit);
      else if (source === 'favorites') selected = words.filter((w) => w.favorite).slice(0, limit);
      else if (source === 'manual') selected = words.filter((w) => chosen.has(w.id));
      else selected = pickReviewWords(words, now, words.length, Math.random).slice(0, limit);
      set = generateQuiz(selected, ctx, QUESTION_TYPES.filter((t) => types.has(t)));
    }
    if (selected.length === 0) {
      setGenerated(null);
      setError(
        source === 'wrong'
          ? 'Chưa có câu nào làm sai gần đây để luyện lại.'
          : source === 'due'
            ? 'Hiện chưa có từ nào đến hạn ôn. Thử lại sau, hoặc chọn "Ôn tập thông minh".'
            : 'Không có từ nào phù hợp với lựa chọn này. Hãy thêm từ hoặc đổi nguồn từ.',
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
                <select value={source} onChange={(e) => { setSource(e.target.value as QuizSource); setGenerated(null); }}>
                  {(Object.keys(SOURCE_LABEL) as QuizSource[]).map((s) => (
                    <option key={s} value={s}>
                      {SOURCE_LABEL[s]}
                      {s === 'due' ? ` (${dueWords(words, new Date()).length})` : ''}
                    </option>
                  ))}
                </select>
              </label>
              {source !== 'manual' && (
                <label>
                  Số từ tối đa (mỗi từ tối đa 5 câu)
                  <input type="number" min={1} max={20} value={max} onChange={(e) => setMax(Number(e.target.value))} />
                </label>
              )}
            </div>
            <QuestionTypePicker
              all={QUESTION_TYPES}
              selected={types}
              onChange={(n) => {
                setTypes(n);
                setGenerated(null);
              }}
            />
            {source === 'manual' && (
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
                  <button
                    className="primary"
                    disabled={dueWords(words, new Date()).length === 0}
                    title="Chọn các từ đang đến hạn ôn theo lịch FSRS"
                    onClick={() => {
                      setChosen(new Set(dueWords(words, new Date()).map((w) => w.id)));
                      setFilter('');
                      setGenerated(null);
                    }}
                  >
                    Chọn từ đến hạn ôn ({dueWords(words, new Date()).length})
                  </button>
                  <button onClick={() => { setChosen(new Set(words.map((w) => w.id))); setGenerated(null); }}>Chọn tất cả</button>
                  <button onClick={() => { setChosen(new Set()); setGenerated(null); }}>Bỏ chọn</button>
                  <button
                    disabled={words.length === 0}
                    title="Bốc ngẫu nhiên 7 từ trong nhóm sai nhiều nhất và ít được ôn nhất"
                    onClick={() => {
                      setChosen(new Set(pickWeakWords(words, 7, Math.random).map((w) => w.id)));
                      setGenerated(null);
                    }}
                  >
                    Chọn ngẫu nhiên 7 từ yếu nhất
                  </button>
                  <span className="muted small">Đã chọn {chosen.size}/{words.length} từ</span>
                </div>
              </div>
            )}
            {source === 'manual' && (
              <div className="check-list">
                {groupByDay(words.filter((w) => matchesSearch(w, filter))).map((group) => {
                  const allChosen = group.items.every((w) => chosen.has(w.id));
                  return (
                    <div key={group.day} className="day-group">
                      <label className="inline day-head">
                        <input
                          type="checkbox"
                          checked={allChosen}
                          onChange={(e) => {
                            const n = new Set(chosen);
                            group.items.forEach((w) => (e.target.checked ? n.add(w.id) : n.delete(w.id)));
                            setChosen(n);
                            setGenerated(null);
                          }}
                        />
                        <strong>{group.label}</strong>{' '}
                        <span className="muted small">
                          · {group.items.length} từ đã thêm (chọn cả ngày)
                          {group.items.some((w) => isDue(w.srs, new Date())) &&
                            ` · ${group.items.filter((w) => isDue(w.srs, new Date())).length} đến hạn ôn`}
                        </span>
                      </label>
                      <ul className="plain">
                {group.items.map((w) => (
                  <li key={w.id}>
                    <label className="inline">
                      <input
                        type="checkbox"
                        checked={chosen.has(w.id)}
                        onChange={(e) => {
                          const n = new Set(chosen);
                          if (e.target.checked) n.add(w.id);
                          else n.delete(w.id);
                          setChosen(n);
                          setGenerated(null);
                        }}
                      />
                      <span className="jp">{w.text}</span> <span className="muted">{w.meaning}</span>
                      {isDue(w.srs, new Date()) && <span className="due-badge">đến hạn</span>}
                    </label>
                  </li>
                ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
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
