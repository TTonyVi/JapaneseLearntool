import type { Attempt, Word } from '../types';
import { latestWrongAttempts } from './quizGen';
import { hasBeenReviewed, isDue, isMastered, wordStatus } from './srs';
import { dueWords } from './dueLabel';

export type QuizSource = 'review' | 'due' | 'new' | 'all' | 'favorites' | 'manual' | 'wrong';

/** Ôn tập thông minh / từ mới: số từ đầu danh sách được tick sẵn (người học có thể đổi). */
export const REVIEW_PRESELECT = 10;

/**
 * Toàn bộ từ thuộc một nguồn, theo thứ tự cố định để hiện thành danh sách chọn.
 * Ôn tập thông minh: từ đến hạn (hạn cũ trước) → từ hay sai chưa thuộc (sai nhiều trước) → từ mới.
 * 'wrong': các từ có câu mà lần làm gần nhất vẫn sai (sai gần đây nhất trước).
 */
export function sourcePool(source: QuizSource, words: Word[], now: Date, attempts: Attempt[] = []): Word[] {
  switch (source) {
    case 'review': {
      const due = dueWords(words, now);
      const dueIds = new Set(due.map((w) => w.id));
      const weak = words
        .filter((w) => !dueIds.has(w.id) && w.srs.incorrectCount > 0 && !isMastered(w.srs))
        .sort((a, b) => b.srs.incorrectCount - a.srs.incorrectCount);
      const fresh = words.filter((w) => !hasBeenReviewed(w.srs) && !dueIds.has(w.id));
      return [...due, ...weak, ...fresh];
    }
    case 'due':
      return dueWords(words, now);
    case 'new':
      return words.filter((w) => wordStatus(w.srs, now) === 'new');
    case 'favorites':
      return words.filter((w) => w.favorite);
    case 'all':
    case 'manual':
      return words;
    case 'wrong': {
      const byId = new Map(words.map((w) => [w.id, w]));
      const latest = new Map<string, string>();
      for (const a of latestWrongAttempts(attempts)) {
        if (byId.has(a.wordId) && (latest.get(a.wordId) ?? '') < a.at) latest.set(a.wordId, a.at);
      }
      return [...latest.entries()].sort((a, b) => b[1].localeCompare(a[1])).map(([id]) => byId.get(id)!);
    }
  }
}

/** Các từ được tick sẵn khi chọn nguồn. */
export function defaultSelection(source: QuizSource, pool: Word[]): Set<string> {
  if (source === 'manual' || source === 'all') return new Set();
  // Ôn tập thông minh và từ mới có thể rất nhiều: chỉ tick sẵn nhóm đầu để bài không quá dài.
  const picked = source === 'review' || source === 'new' ? pool.slice(0, REVIEW_PRESELECT) : pool;
  return new Set(picked.map((w) => w.id));
}

/** Nhãn ngắn giải thích vì sao từ nằm trong danh sách ôn tập thông minh. */
export function reviewReason(w: Word, now: Date): 'due' | 'weak' | 'new' | null {
  if (isDue(w.srs, now)) return 'due';
  if (!hasBeenReviewed(w.srs)) return 'new';
  if (w.srs.incorrectCount > 0 && !isMastered(w.srs)) return 'weak';
  return null;
}
