import { useEffect, useRef, useState } from 'react';
import type { AppApi } from '../useAppData';
import type { Session } from '../types';
import { QUESTION_TYPE_LABEL } from '../types';
import { RETRIES_PER_WRONG, currentAnswer, currentQuestion, scoreOf, unseenTypesForWord } from '../lib/session';
import { buildExplanation } from '../lib/explain';
import { Highlight, highlightTargets } from './Highlight';
import { isMuted, playCorrect, playWrong, setMuted } from '../lib/sound';
import { isReadingCorrect } from '../lib/kana';

interface Props {
  api: AppApi;
  session: Session;
  onExit: () => void;
}

export function QuizRunner({ api, session, onExit }: Props) {
  const q = currentQuestion(session);
  const ans = currentAnswer(session);
  const [muted, setMutedState] = useState(isMuted());
  // Thời điểm trả lời gần nhất: chặn "Câu tiếp theo" bị kích hoạt ngay bởi chính phím Enter vừa dùng để nộp đáp án.
  const answeredAt = useRef(0);
  const goNext = () => {
    if (Date.now() - answeredAt.current < 400) return;
    void api.next(session);
  };

  /** Chọn đáp án: phát âm đúng/sai rồi chấm. */
  const choose = (index: number) => {
    if (!q || ans) return;
    if (index === q.correctIndex) playCorrect();
    else playWrong();
    answeredAt.current = Date.now();
    api.answer(session, index);
  };
  /** Câu hỏi dạng gõ: chấm theo nội dung người dùng nhập. */
  const submitTyped = (text: string) => {
    if (!q || ans || !text.trim()) return;
    if (isReadingCorrect(text, q.options[q.correctIndex])) playCorrect();
    else playWrong();
    answeredAt.current = Date.now();
    api.answer(session, text);
  };
  const score = scoreOf(session);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      if (!q) return;
      if (!ans) {
        if (q.kind === 'typed') return;
        const n = Number(e.key);
        if (n >= 1 && n <= q.options.length) choose(n - 1);
      } else if ((e.key === '2' || e.key === '3' || e.key === '4') && ans.correct && !q.retryOf) {
        api.rate(session, q.id, Number(e.key) as 2 | 3 | 4);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, ans, session, api]);

  if (!q) return null;
  const targets = highlightTargets(q.word);
  // Giữ lại thông tin có thể làm lộ đáp án các câu chưa làm của cùng từ.
  const pending = unseenTypesForWord(session, q);
  const explanation = ans ? buildExplanation(q, ans.selectedIndex, pending, ans.typed) : null;
  const isLast = session.seen + 1 >= session.questions.length;

  return (
    <div className="stack">
      <div className="progress-bar row between">
        <strong>{session.seen + 1} / {score.total}</strong>
        <span className="muted">
          Đã trả lời {score.answered} · Đúng {score.correct} · Còn lại {score.remaining}
          {score.retries > 0 ? ` · ${score.retries} lần làm lại` : ''}
        </span>
        <span className="row">
          <button
            aria-pressed={!muted}
            onClick={() => {
              setMuted(!muted);
              setMutedState(!muted);
            }}
          >
            {muted ? '🔇 Âm thanh: tắt' : '🔊 Âm thanh: bật'}
          </button>
          <button onClick={onExit}>Thoát (lưu tiến độ)</button>
        </span>
      </div>
      <progress max={score.total} value={score.answered} aria-label="Tiến độ" />

      <section className="card question">
        <div className="muted small">{QUESTION_TYPE_LABEL[q.type]}</div>
        <p className="prompt jp"><Highlight text={q.prompt} targets={targets} /></p>
        {q.promptSub && <p className="muted">{q.promptSub}</p>}
        {q.kind === 'typed' && (
          <TypedAnswer
            key={q.id}
            disabled={!!ans}
            value={ans?.typed}
            correct={explanation ? explanation.correct : undefined}
            onSubmit={submitTyped}
          />
        )}
        {q.kind !== 'typed' && (
          <div className="options" role="group" aria-label="Các đáp án">
            {q.options.map((opt, i) => {
              let cls = 'option';
              if (ans) {
                if (i === q.correctIndex) cls += ' correct';
                else if (i === ans.selectedIndex) cls += ' wrong';
              }
              return (
                <button key={i} className={cls} disabled={!!ans} onClick={() => choose(i)}>
                  <span className="key">{i + 1}</span>
                  <span className="jp">{opt}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {explanation && (
        <section className={`card feedback ${explanation.correct ? 'ok' : 'bad'}`} aria-live="polite">
          <h2>{explanation.correct ? '✓ Chính xác!' : '✗ Chưa đúng'}</h2>
          {!explanation.correct && <p className="notice">{RETRIES_PER_WRONG[q.type] > 1 ? `Câu này sẽ được hỏi lại ${RETRIES_PER_WRONG[q.type]} lần nữa ở cuối bài.` : 'Câu này sẽ được hỏi lại ở cuối bài cho đến khi bạn trả lời đúng.'}</p>}
          {!explanation.correct && explanation.wrongWhy && (
            <p>{q.kind === 'typed' ? '' : `Bạn chọn 「${explanation.selectedOption}」. `}{explanation.wrongWhy}</p>
          )}
          <p>Đáp án đúng: <strong className="jp">{explanation.correctOption}</strong></p>
          <dl>
            <dt>Từ</dt>
            <dd><span className="jp big">{explanation.wordText}</span> <span className="muted">({explanation.levelNote})</span></dd>
            {explanation.reading && (<><dt>Cách đọc</dt><dd className="jp">{explanation.reading}</dd></>)}
            {explanation.meaning && (<><dt>Nghĩa</dt><dd>{explanation.meaning}</dd></>)}
            {explanation.synonym && (
              <>
                <dt>Từ đồng nghĩa</dt>
                <dd>
                  <span className="jp">{explanation.synonym.text}</span>
                  {explanation.synonym.reading && explanation.synonym.reading !== explanation.synonym.text && (
                    <span className="jp muted"> ({explanation.synonym.reading})</span>
                  )}
                  {explanation.synonym.meaning && <>: {explanation.synonym.meaning}</>}
                </dd>
              </>
            )}
            {explanation.otherMeanings.length > 0 && (
              <>
                <dt>Nghĩa khác</dt>
                <dd className="muted">{explanation.otherMeanings.join(' · ')}</dd>
              </>
            )}
            {explanation.kanji.length > 0 && (
              <>
                <dt>Hán Việt</dt>
                <dd>
                  {explanation.kanji.map((k) => (
                    <div key={k.char}>
                      <span className="jp">{k.char}</span> — {k.hanViet}{k.meaning ? ` (${k.meaning})` : ''}
                      {k.unverified ? ' · chưa xác minh' : ''}
                    </div>
                  ))}
                  <div className="muted small">{explanation.hanVietCaveat}</div>
                </dd>
              </>
            )}
            {explanation.exampleJa && (
              <>
                <dt>{explanation.exampleLabel}</dt>
                <dd>
                  <div className="jp"><Highlight text={explanation.exampleJa} targets={targets} /></div>
                  {explanation.exampleVi && <div className="muted">{explanation.exampleVi}</div>}
                </dd>
              </>
            )}
            {explanation.showcase && (
              <>
                <dt>Ví dụ minh họa</dt>
                <dd>
                  <div className="jp"><Highlight text={explanation.showcase.ja} targets={[explanation.showcase.form]} /></div>
                  <div className="muted">{explanation.showcase.vi}</div>
                </dd>
              </>
            )}
            {explanation.connection && (<><dt>Kết hợp</dt><dd className="jp connection">{explanation.connection}</dd></>)}
            {explanation.similar.length > 0 && (<><dt>Dễ nhầm với</dt><dd className="jp">{explanation.similar.join(' · ')}</dd></>)}
            {explanation.note && (<><dt>Ghi chú</dt><dd>{explanation.note}</dd></>)}
          </dl>
          {explanation.withheld && (
            <p className="muted small">
              Hán Việt, ví dụ và ghi chú của từ này được ẩn để không lộ đáp án các câu sau; sẽ hiện đầy đủ ở câu cuối của từ.
            </p>
          )}
          {explanation.unverifiedNotes.length > 0 && (
            <p className="muted small">{explanation.unverifiedNotes.join(' ')}</p>
          )}
          {!q.retryOf && ans && (
            <div className="rating" role="group" aria-label="Mức nhớ của bạn">
              {ans.correct ? (
                <>
                  <span className="muted small">Mức nhớ (tùy chọn, quyết định lịch ôn):</span>
                  {([[2, 'Khó'], [3, 'Tốt'], [4, 'Dễ']] as const).map(([value, label]) => (
                    <button
                      key={value}
                      className={(ans.rating ?? 3) === value ? 'primary' : ''}
                      aria-pressed={(ans.rating ?? 3) === value}
                      onClick={() => api.rate(session, q.id, value)}
                    >
                      {label} <span className="muted">({value})</span>
                    </button>
                  ))}
                </>
              ) : (
                <span className="muted small">Trả lời sai được tính là "Quên": từ này sẽ được lên lịch ôn lại sớm.</span>
              )}
            </div>
          )}
          <div className="row">
            <button className="primary" autoFocus onClick={goNext}>
              {isLast ? 'Xem kết quả' : 'Câu tiếp theo'} <span className="muted">(Enter)</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function TypedAnswer(props: {
  disabled: boolean;
  value?: string;
  correct?: boolean;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState('');
  const shown = props.disabled ? (props.value ?? '') : text;
  const cls = props.correct === undefined ? '' : props.correct ? ' correct' : ' wrong';
  return (
    <div className="typed">
      <input
        className={'typed-input jp' + cls}
        value={shown}
        disabled={props.disabled}
        autoFocus
        autoComplete="off"
        lang="ja"
        placeholder="ひらがなで入力…"
        aria-label="Nhập cách đọc bằng hiragana"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          // Không chấm khi Enter chỉ dùng để xác nhận bộ gõ (IME).
          if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            // Hủy hành vi mặc định để Enter không "kích hoạt" nút Câu tiếp theo vừa nhận focus.
            e.preventDefault();
            props.onSubmit(text);
          }
        }}
      />
      <button className="primary" disabled={props.disabled || !text.trim()} onClick={() => props.onSubmit(text)}>
        Kiểm tra
      </button>
    </div>
  );
}
