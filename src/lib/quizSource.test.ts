import { describe, expect, it } from 'vitest';
import type { Word } from '../types';
import { createWord } from './words';
import { REVIEW_PRESELECT, defaultSelection, reviewReason, sourcePool } from './quizSource';

const NOW = new Date('2026-10-24T09:00:00');
const past = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

function word(text: string, srs: Partial<Word['srs']> = {}, extra: Partial<Word> = {}): Word {
  const w = createWord(text, NOW, { meaning: 'nghĩa', example: { ja: `${text}。`, vi: 'ví dụ' }, ...extra });
  return { ...w, srs: { ...w.srs, ...srs } };
}

// Thẻ đã ôn: chỉ cần lastReviewed/nextReview (isDue đọc nextReview khi chưa có thẻ FSRS).
const due = (text: string, overdueDays: number) => word(text, { lastReviewed: past(overdueDays + 3), nextReview: past(overdueDays), correctCount: 1 });
const weak = (text: string, wrong: number) =>
  word(text, { lastReviewed: past(1), nextReview: new Date(NOW.getTime() + 5 * 86_400_000).toISOString(), incorrectCount: wrong, correctCount: 1 });

describe('quiz source pools', () => {
  const words = [word('新A'), weak('弱1', 1), due('期B', 1), weak('弱3', 3), due('期A', 4), word('新B', {}, { favorite: true })];

  it('smart review lists every candidate: due (oldest first), then weak (most wrong first), then new', () => {
    expect(sourcePool('review', words, NOW).map((w) => w.text)).toEqual(['期A', '期B', '弱3', '弱1', '新A', '新B']);
  });

  it('other sources list all their words, not a capped number', () => {
    expect(sourcePool('due', words, NOW).map((w) => w.text)).toEqual(['期A', '期B']);
    expect(sourcePool('new', words, NOW).map((w) => w.text).sort()).toEqual(['新A', '新B']);
    expect(sourcePool('favorites', words, NOW).map((w) => w.text)).toEqual(['新B']);
    expect(sourcePool('all', words, NOW)).toHaveLength(words.length);
    expect(sourcePool('wrong', words, NOW)).toEqual([]);
  });

  it('pre-selects sensibly per source', () => {
    const many = Array.from({ length: REVIEW_PRESELECT + 5 }, (_, i) => due(`期${i}`, i + 1));
    expect(defaultSelection('review', sourcePool('review', many, NOW)).size).toBe(REVIEW_PRESELECT);
    expect(defaultSelection('due', sourcePool('due', many, NOW)).size).toBe(many.length);
    expect(defaultSelection('new', many).size).toBe(REVIEW_PRESELECT);
    expect(defaultSelection('all', many).size).toBe(0);
    expect(defaultSelection('manual', many).size).toBe(0);
  });

  it('labels why a word is in the smart review list', () => {
    expect(reviewReason(due('期', 1), NOW)).toBe('due');
    expect(reviewReason(weak('弱', 2), NOW)).toBe('weak');
    expect(reviewReason(word('新'), NOW)).toBe('new');
  });
});

describe('wrong-answer source', () => {
  it('lists words whose latest attempt of some question type is still wrong, most recent first', () => {
    const a = word('甲');
    const b = word('乙');
    const c = word('丙');
    const at = (h: number) => new Date(NOW.getTime() - h * 3_600_000).toISOString();
    const att = (w: Word, type: 'meaning' | 'fill', correct: boolean, h: number) => ({ id: w.text + type + h, sessionId: 's', wordId: w.id, wordText: w.text, type, correct, at: at(h) });
    const attempts = [
      att(a, 'meaning', false, 5),
      att(b, 'fill', false, 3),
      att(b, 'fill', true, 1), // b đã làm đúng lại → không còn sai
      att(c, 'meaning', false, 2),
      att({ ...a, id: 'đã-xóa' }, 'meaning', false, 1), // từ không còn tồn tại
    ];
    const pool = sourcePool('wrong', [a, b, c], NOW, attempts);
    expect(pool.map((w) => w.text)).toEqual(['丙', '甲']);
    expect(defaultSelection('wrong', pool).size).toBe(2);
  });
});
