import { useEffect, useRef, useState } from 'react';
import type { AppData, Session } from '../types';
import { GRAMMAR_QUESTION_TYPES, QUESTION_TYPE_LABEL, type GrammarQuestionType } from '../types';
import { QuestionTypePicker } from './QuestionTypePicker';
import {
  generateGrammarPractice,
  generateGrammarQuiz,
  hasGrammarContent,
  type GrammarSet,
} from '../lib/grammar';
import { latestWrongAttempts } from '../lib/quizGen';
import { createSession, scoreOf } from '../lib/session';
import { matchesSearch } from '../lib/words';
import { groupByDay } from '../lib/groupByDay';
import { dueWords } from '../lib/dueLabel';
import { isDue } from '../lib/srs';
import { useNow } from '../useNow';

interface Props {
  view: AppData; // dữ liệu ngữ pháp: words, sessions, attempts
  aiReady: boolean;
  fixBusy: boolean;
  onFix: (ids: string[]) => void;
  onStart: (s: Session) => void;
  onResume: (id: string) => void;
  onAbandon: (s: Session) => void;
  onEdit: (id: string) => void;
}

/** Chọn mẫu ngữ pháp (đã có nội dung) để luyện tập bằng câu hỏi trắc nghiệm. */
export function GrammarPractice({ view, aiReady, fixBusy, onFix, onStart, onResume, onAbandon, onEdit }: Props) {
  const points = view.words.filter(hasGrammarContent);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState('');
  const [lesson, setLesson] = useState('');
  // Chỉ hiện các mẫu đang đến hạn ôn để chọn nhanh những mẫu muốn ôn ngay.
  const [dueOnly, setDueOnly] = useState(false);
  const [types, setTypes] = useState<Set<GrammarQuestionType>>(new Set(GRAMMAR_QUESTION_TYPES));
  const [generated, setGenerated] = useState<{ set: GrammarSet; count: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Phần xem trước / lỗi nằm dưới danh sách dài: cuộn tới để người học thấy kết quả của nút vừa bấm.
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (generated || error) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [generated, error]);

  const now = useNow();
  const dueNow = dueWords(points, now);
  const lessons = [...new Set(points.map((p) => p.grammar?.lesson).filter((l): l is string => !!l))].sort(
    (a, b) => a.localeCompare(b, 'vi', { numeric: true }),
  );
  const visible = points.filter(
    (p) => (!dueOnly || isDue(p.srs, now)) && (!lesson || p.grammar?.lesson === lesson) && matchesSearch(p, filter),
  );

  const active = view.sessions
    .filter((s) => s.status === 'active')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const wrongNow = latestWrongAttempts(view.attempts).filter((a) => view.words.some((w) => w.id === a.wordId));

  const ctx = () => ({ allPoints: view.words, rng: Math.random });

  const generate = () => {
    setError(null);
    const selected = points.filter((p) => chosen.has(p.id));
    if (selected.length === 0) {
      setGenerated(null);
      setError('Hãy chọn ít nhất một mẫu ngữ pháp.');
      return;
    }
    setGenerated({ set: generateGrammarQuiz(selected, ctx(), GRAMMAR_QUESTION_TYPES.filter((t) => types.has(t))), count: selected.length });
  };

  const practiceWrong = () => {
    setError(null);
    const set = generateGrammarPractice(
      view.attempts.filter((a) => (types as Set<string>).has(a.type)),
      view.words,
      ctx(),
      30,
    );
    if (set.questions.length === 0 && set.skipped.length === 0) {
      setGenerated(null);
      setError('Chưa có câu ngữ pháp nào làm sai gần đây để luyện lại.');
      return;
    }
    // Tick các mẫu có câu sai để thấy rõ bài luyện lại gồm những mẫu nào.
    setChosen(new Set([...set.questions, ...set.skipped].map((q) => q.wordId)));
    setDueOnly(false);
    setGenerated({ set, count: new Set(set.questions.map((q) => q.wordId)).size });
  };

  const toggle = (ids: string[], on: boolean) => {
    const n = new Set(chosen);
    ids.forEach((id) => (on ? n.add(id) : n.delete(id)));
    setChosen(n);
    setGenerated(null);
  };

  const fixable = generated ? [...new Set(generated.set.skipped.filter((s) => s.fixable !== false).map((s) => s.wordId))] : [];

  return (
    <div className="stack">
      {active.length > 0 && (
        <section className="card">
          <h2>Phiên ngữ pháp đang dở</h2>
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
                        if (window.confirm('Bỏ phiên này? Kết quả các câu đã làm vẫn được giữ trong lịch sử.')) onAbandon(s);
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
        <h2>Luyện tập ngữ pháp</h2>
        {points.length === 0 ? (
          <p className="empty">Chưa có mẫu ngữ pháp nào đủ nội dung (ý nghĩa và ví dụ). Hãy thêm và tạo nội dung ở trên.</p>
        ) : (
          <>
            <div className="row">
              <input
                type="search"
                placeholder="Tìm trong các mẫu đã có nội dung…"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                aria-label="Tìm mẫu ngữ pháp"
              />
              {lessons.length > 0 && (
                <select value={lesson} onChange={(e) => setLesson(e.target.value)} aria-label="Lọc theo bài">
                  <option value="">Tất cả các bài</option>
                  {lessons.map((l) => (
                    <option key={l} value={l}>{l} ({points.filter((p) => p.grammar?.lesson === l).length} mẫu)</option>
                  ))}
                </select>
              )}
            </div>
            <QuestionTypePicker
              all={GRAMMAR_QUESTION_TYPES}
              selected={types}
              onChange={(n) => {
                setTypes(n);
                setGenerated(null);
              }}
            />
            <div className="row">
              <button onClick={() => toggle(visible.map((p) => p.id), true)}>
                Chọn tất cả{dueOnly ? ` (${visible.length} mẫu đến hạn)` : lesson ? ` (${lesson})` : ''}
              </button>
              <button onClick={() => toggle(visible.map((p) => p.id), false)}>Bỏ chọn</button>
              <button
                className="primary"
                disabled={dueNow.length === 0}
                title="Chọn các mẫu đang đến hạn ôn theo lịch FSRS"
                onClick={() => {
                  setChosen(new Set(dueNow.map((p) => p.id)));
                  setDueOnly(true);
                  setLesson('');
                  setFilter('');
                  setGenerated(null);
                }}
              >
                Chọn mẫu đến hạn ôn ({dueNow.length})
              </button>
              <button onClick={practiceWrong} disabled={wrongNow.length === 0}>
                Luyện lại câu sai {wrongNow.length > 0 ? `(${wrongNow.length} câu)` : ''}
              </button>
              <span className="muted small">Đã chọn {chosen.size}/{points.length} mẫu</span>
            </div>
            {dueOnly && (
              <p className="notice">
                Đang chỉ hiện {visible.length} mẫu đến hạn ôn. Bỏ tick những mẫu chưa muốn ôn.{' '}
                <button className="link" onClick={() => setDueOnly(false)}>Hiện tất cả {points.length} mẫu</button>
              </p>
            )}
            <div className="check-list">
              {groupByDay(visible).map((group) => (
                <div key={group.day} className="day-group">
                  <label className="inline day-head">
                    <input
                      type="checkbox"
                      checked={group.items.every((p) => chosen.has(p.id))}
                      onChange={(e) => toggle(group.items.map((p) => p.id), e.target.checked)}
                    />
                    <strong>{group.label}</strong>{' '}
                    <span className="muted small">
                      · {group.items.length} mẫu đã thêm (chọn cả ngày)
                      {group.items.some((p) => isDue(p.srs, now)) &&
                        ` · ${group.items.filter((p) => isDue(p.srs, now)).length} đến hạn ôn`}
                    </span>
                  </label>
                  <ul className="plain">
                    {group.items.map((p) => (
                      <li key={p.id}>
                        <label className="inline">
                          <input type="checkbox" checked={chosen.has(p.id)} onChange={(e) => toggle([p.id], e.target.checked)} />
                          <span className="jp">{p.text}</span> <span className="muted">{p.meaning}</span>
                          {isDue(p.srs, now) && <span className="due-badge">đến hạn</span>}
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="row">
              <button className="primary" onClick={generate}>{generated ? 'Tạo lại (xáo trộn mới)' : 'Tạo bộ câu hỏi'}</button>
            </div>
          </>
        )}
        <div ref={resultRef} />
        {error && <p role="alert" className="error">{error}</p>}
      </section>

      {generated && (
        <section className="card" aria-live="polite">
          <h2>Xem trước</h2>
          <p>
            <strong>{generated.set.questions.length}</strong> câu hỏi từ <strong>{generated.count}</strong> mẫu, trộn lẫn trong một bài
            (tất cả đều là trắc nghiệm).
          </p>
          {generated.set.skipped.length > 0 && (
            <>
              <h3>Câu hỏi không tạo được ({generated.set.skipped.length})</h3>
              <p className="muted small">Để tránh bịa thông tin, các câu này được bỏ qua.</p>
              {aiReady && fixable.length > 0 && (
                <div className="row">
                  <button className="primary" disabled={fixBusy} onClick={() => onFix(fixable)}>
                    {fixBusy ? 'Đang tạo bằng AI…' : `Sửa tất cả bằng AI (${fixable.length} mẫu)`}
                  </button>
                </div>
              )}
              <ul className="plain small">
                {generated.set.skipped.map((s, i) => (
                  <li key={i}>
                    <span className="jp">{s.wordText}</span> — {QUESTION_TYPE_LABEL[s.type]}: {s.reason}{' '}
                    {aiReady && s.fixable !== false && (
                      <>
                        <button className="link" disabled={fixBusy} onClick={() => onFix([s.wordId])}>Sửa bằng AI</button>
                        {' · '}
                      </>
                    )}
                    <button className="link" onClick={() => onEdit(s.wordId)}>Sửa mẫu</button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {generated.set.questions.length === 0 ? (
            <p className="error">Không tạo được câu hỏi nào. Hãy bổ sung ví dụ và đáp án nhiễu hoặc dùng AI.</p>
          ) : (
            <div className="row">
              <button
                className="primary"
                onClick={() => onStart(createSession(generated.set.questions, generated.set.skipped, 'jlpt'))}
              >
                Bắt đầu ({generated.set.questions.length} câu)
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

