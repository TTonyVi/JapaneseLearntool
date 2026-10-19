import type { AppApi } from '../useAppData';
import type { WordStatus } from '../types';
import { wordStatus } from '../lib/srs';
import { describeDue, dueSoon, dueWords } from '../lib/dueLabel';
import { useNow } from '../useNow';
import { latestWrongAttempts } from '../lib/quizGen';
import { hasContent } from '../lib/aiContent';
import type { QuizSource } from './QuizSetup';
import { STATUS_LABEL } from './WordsPage';

const RECENT = 50;

export function Dashboard({ api, onQuiz }: { api: AppApi; onQuiz: (preset: QuizSource) => void }) {
  const { words, attempts, sessions } = api.data;
  const now = useNow();
  const dueList = dueWords(words, now);
  const soon = dueSoon(words, now);
  const grammarDue = dueWords(api.grammar.words, now).length;
  const counts: Record<WordStatus, number> = { new: 0, learning: 0, mastered: 0, due: 0 };
  words.forEach((w) => counts[wordStatus(w.srs, now)]++);

  const recent = attempts.filter((a) => !a.retry).sort((a, b) => b.at.localeCompare(a.at)).slice(0, RECENT);
  const accuracy = recent.length ? Math.round((recent.filter((a) => a.correct).length / recent.length) * 100) : null;
  const active = sessions.filter((s) => s.status === 'active').length;
  // Khớp với bài "Luyện lại câu sai": các câu mà lần làm gần nhất vẫn sai, của từ còn tồn tại và đã có nội dung.
  const practicable = new Map(words.filter(hasContent).map((w) => [w.id, w]));
  const wrongNow = latestWrongAttempts(attempts).filter((a) => practicable.has(a.wordId));
  const wrongCount = new Set(wrongNow.map((a) => a.wordId)).size;

  if (words.length === 0) {
    return (
      <section className="card">
        <h2>Chào mừng!</h2>
        <p className="empty">Bạn chưa có từ vựng nào. Sang tab "Từ vựng" để thêm từ hoặc nạp bộ từ mẫu để dùng thử.</p>
      </section>
    );
  }

  return (
    <div className="stack">
      <section className="stats">
        <Stat label="Tổng số từ" value={words.length} />
        <Stat label="Từ mới" value={counts.new} />
        <Stat label="Đang học" value={counts.learning} />
        <Stat label="Đã thuộc" value={counts.mastered} />
        <Stat label="Đến hạn ôn" value={counts.due} highlight={counts.due > 0} />
        <Stat label={`Chính xác (${recent.length} câu gần nhất)`} value={accuracy === null ? '—' : `${accuracy}%`} />
      </section>
      <section className="card">
        <h2>Bắt đầu học</h2>
        <div className="row">
          <button className="primary" onClick={() => onQuiz('review')}>
            Ôn tập ngay {counts.due > 0 ? `(${counts.due} từ đến hạn)` : ''}
          </button>
          <button onClick={() => onQuiz('wrong')} disabled={wrongCount === 0}>
            Luyện lại câu sai {wrongCount > 0 ? `(${wrongNow.length} câu, ${wrongCount} từ)` : ''}
          </button>
          <button onClick={() => onQuiz('new')}>Học từ mới</button>
        </div>
        {active > 0 && <p className="notice">Bạn có {active} phiên đang dở. Mở tab "Luyện tập" để tiếp tục.</p>}
        <p className="muted small">
          Lịch ôn do thuật toán FSRS tính (độ nhớ mong muốn 90%): từ mới hoặc từ quên quay lại sau 1–10 phút, từ nhớ tốt được ôn thưa dần theo ngày.
        </p>
      </section>
      <section className="card">
        <h2>Cần ôn ({dueList.length} từ)</h2>
        {dueList.length === 0 ? (
          <p className="muted">
            Hiện không có từ nào đến hạn.
            {soon.length > 0 ? ` ${soon.length} từ sẽ đến hạn trong 24 giờ tới (sớm nhất: ${describeDue(soon[0].srs, now)}).` : ''}
          </p>
        ) : (
          <ul className="plain due-list">
            {dueList.slice(0, 12).map((w) => (
              <li key={w.id} className="row between">
                <span>
                  <span className="jp big">{w.text}</span> <span className="muted">{w.meaning}</span>
                </span>
                <span className="muted small">{describeDue(w.srs, now)}</span>
              </li>
            ))}
          </ul>
        )}
        {dueList.length > 12 && <p className="muted small">…và {dueList.length - 12} từ nữa. Bấm "Ôn tập ngay" để làm theo thứ tự ưu tiên.</p>}
        {dueList.length > 0 && soon.length > 0 && <p className="muted small">Sắp đến hạn trong 24 giờ tới: {soon.length} từ.</p>}
        {grammarDue > 0 && (
          <p className="notice">Ngữ pháp: {grammarDue} mẫu đến hạn. Mở tab "Luyện tập ngữ pháp" để ôn.</p>
        )}
      </section>
      <section className="card">
        <h2>Trạng thái từ</h2>
        <p className="muted small">{(Object.keys(STATUS_LABEL) as WordStatus[]).map((s) => `${STATUS_LABEL[s]}: ${counts[s]}`).join(' · ')}</p>
      </section>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number | string; highlight?: boolean }) {
  return (
    <div className={`stat ${highlight ? 'hl' : ''}`}>
      <div className="stat-value">{value}</div>
      <div className="muted small">{label}</div>
    </div>
  );
}
