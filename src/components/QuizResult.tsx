import type { Session } from '../types';
import { QUESTION_TYPE_LABEL } from '../types';
import { createSession, reshuffleOptions, scoreOf, wrongQuestions } from '../lib/session';
import { shuffleSpread } from '../lib/shuffle';
import { Highlight, highlightTargets } from './Highlight';

interface Props {
  session: Session;
  onRetry: (s: Session) => void;
  onClose: () => void;
}

export function QuizResult({ session, onRetry, onClose }: Props) {
  const score = scoreOf(session);
  const wrong = wrongQuestions(session);
  const answerOf = (id: string) => session.answers.find((a) => a.questionId === id);

  const retry = () => {
    const qs = shuffleSpread(wrong.map((q) => reshuffleOptions(q)), (q) => q.wordId);
    onRetry(createSession(qs, [], session.mode));
  };

  /** Làm lại toàn bộ bài vừa xong: cùng câu hỏi, thứ tự câu và đáp án được xáo lại. */
  const again = () => {
    const originals = session.questions.filter((q) => !q.retryOf);
    const qs = shuffleSpread(originals.map((q) => reshuffleOptions(q)), (q) => q.wordId);
    onRetry(createSession(qs, session.skipped, session.mode));
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Kết quả</h2>
        <p className="big">
          {score.firstCorrect} / {score.firstTotal} câu đúng ngay lần đầu (
            {score.firstTotal === 0 ? 0 : Math.round((score.firstCorrect / score.firstTotal) * 100)}%)
        </p>
        {score.retries > 0 && (
          <p className="muted">Bạn đã làm lại {score.retries} lần để sửa các câu sai cho đến khi đúng hết.</p>
        )}
        <div className="row">
          <button className={wrong.length > 0 ? '' : 'primary'} onClick={again}>Làm lại cả bài ({score.firstTotal} câu)</button>
          {wrong.length > 0 && <button className="primary" onClick={retry}>Luyện lại {wrong.length} câu sai</button>}
          <button onClick={onClose}>Về trang bài tập</button>
        </div>
      </section>

      <section className="card">
        <h2>Các câu làm sai ({wrong.length})</h2>
        {wrong.length === 0 && <p className="empty">Bạn trả lời đúng tất cả. Tuyệt vời!</p>}
        <ul className="plain">
          {wrong.map((q) => {
            const a = answerOf(q.id);
            return (
              <li key={q.id} className="review-item">
                <div className="muted small">{QUESTION_TYPE_LABEL[q.type]} · <span className="jp">{q.word.text}</span></div>
                <div className="jp"><Highlight text={q.prompt} targets={highlightTargets(q.word)} /></div>
                <div className="error">Bạn chọn: <span className="jp">{a ? (a.typed ?? q.options[a.selectedIndex]) : '—'}</span></div>
                <div>Đáp án: <strong className="jp">{q.options[q.correctIndex]}</strong></div>
                {q.word.meaning && <div className="muted">{q.word.meaning}</div>}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
