import type { AppApi } from '../useAppData';
import type { WordStatus } from '../types';
import { wordStatus } from '../lib/srs';
import { latestWrongAttempts } from '../lib/quizGen';
import { hasContent } from '../lib/aiContent';
import type { QuizSource } from './QuizSetup';
import { STATUS_LABEL } from './WordsPage';

const RECENT = 50;

export function Dashboard({ api, onQuiz }: { api: AppApi; onQuiz: (preset: QuizSource) => void }) {
  const { words, attempts, sessions } = api.data;
  const now = new Date();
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
          Lịch ôn: sai → ôn lại ngay; đúng → lần sau cách 1, 3, 7, 14, 30 ngày (quy tắc đơn giản, không phải tối ưu khoa học).
        </p>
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
