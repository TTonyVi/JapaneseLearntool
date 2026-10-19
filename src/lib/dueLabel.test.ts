import { describe, expect, it } from 'vitest';
import { describeDue, dueSoon, dueWords } from './dueLabel';
import { scheduleReview } from './fsrs';
import { countAnswer, initialSrs } from './srs';
import { createWord } from './words';

const NOW = new Date(2026, 0, 10, 9, 0, 0);
const at = (days: number, h = 9, m = 0) => new Date(2026, 0, 10 + days, h, m, 0);

const review = (when: Date, correct = true) =>
  scheduleReview(countAnswer(initialSrs(), correct), correct ? 3 : 1, 's' + when.getTime(), when);

describe('due tracking', () => {
  it('describes learning cards in minutes and review cards in days', () => {
    const justLearned = review(NOW);
    expect(describeDue(justLearned, NOW)).toBe('quay lại sau 10 phút');
    expect(describeDue(justLearned, new Date(NOW.getTime() + 12 * 60000))).toBe('đến hạn ngay');
    const graduated = { ...justLearned, fsrs: { ...justLearned.fsrs!, state: 2 } };
    expect(describeDue({ ...graduated, nextReview: at(-3, 21).toISOString() }, NOW)).toBe('quá hạn 3 ngày');
    expect(describeDue({ ...graduated, nextReview: at(0, 21).toISOString() }, NOW)).toBe('đến hạn hôm nay');
    expect(describeDue({ ...graduated, nextReview: at(1, 8).toISOString() }, NOW)).toBe('ngày mai');
    expect(describeDue({ ...graduated, nextReview: at(5).toISOString() }, NOW)).toBe('sau 5 ngày');
  });

  it('lists due words oldest first and separates those due within 24 hours', () => {
    const mk = (text: string, srs = initialSrs()) => createWord(text, NOW, { srs });
    const old = mk('古い', review(at(-5)));
    const recent = mk('新しい', review(at(-1)));
    const fresh = mk('未習');
    const justLearned = mk('今', review(NOW));
    const later = mk('先', { ...review(at(-1)), nextReview: at(3).toISOString(), fsrs: { ...review(at(-1)).fsrs!, state: 2, due: at(3).toISOString() } });
    const list = [recent, fresh, justLearned, later, old];
    expect(dueWords(list, NOW).map((w) => w.text)).toEqual(['古い', '新しい']);
    const later10 = new Date(NOW.getTime() + 11 * 60000);
    expect(dueWords(list, later10).map((w) => w.text)).toContain('今'); // đến hạn đúng giờ trong cùng ngày
    expect(dueSoon(list, NOW).map((w) => w.text)).toEqual(['今']);
  });
});
