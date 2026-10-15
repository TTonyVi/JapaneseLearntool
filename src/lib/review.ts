import type { KanjiNote, Word } from '../types';
import { MASTERED_BOX, isDue, hasBeenReviewed } from './srs';
import { shuffle, type Rng } from './shuffle';

/**
 * Chọn từ cho phiên ôn tập: ưu tiên từ đến hạn (hạn cũ nhất trước), rồi từ từng trả lời sai
 * chưa thuộc, rồi từ mới. Sau khi cắt theo số lượng, thứ tự được xáo trộn (không theo danh sách từ).
 */
export function pickReviewWords(words: Word[], now: Date, max: number, rng: Rng): Word[] {
  const due = words
    .filter((w) => isDue(w.srs, now))
    .sort((a, b) => (a.srs.nextReview ?? '').localeCompare(b.srs.nextReview ?? ''));
  const dueIds = new Set(due.map((w) => w.id));
  const weak = words.filter((w) => !dueIds.has(w.id) && w.srs.incorrectCount > 0 && w.srs.box < MASTERED_BOX);
  const fresh = words.filter((w) => !hasBeenReviewed(w.srs));
  const picked = [...due, ...shuffle(weak, rng), ...shuffle(fresh, rng)].slice(0, max);
  return shuffle(picked, rng);
}

/** "染=NHIỄM=nhuộm" mỗi dòng một chữ; thêm "?" cuối dòng nếu chưa chắc chắn. */
export function parseKanjiLines(text: string): KanjiNote[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const unverified = line.endsWith('?') || line.endsWith('？');
      const body = unverified ? line.slice(0, -1) : line;
      const [char, hanViet, ...rest] = body.split(/[=＝]/).map((s) => s.trim());
      if (!char || !hanViet) return [];
      const meaning = rest.join('=').trim();
      return [{ char, hanViet, meaning: meaning || undefined, unverified: unverified || undefined }];
    });
}

export function formatKanjiLines(kanji: KanjiNote[]): string {
  return kanji
    .map((k) => `${k.char}=${k.hanViet}${k.meaning ? `=${k.meaning}` : ''}${k.unverified ? '?' : ''}`)
    .join('\n');
}

export const splitLines = (s: string): string[] =>
  s
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/**
 * Chọn ngẫu nhiên `n` từ trong nhóm "yếu nhất": xếp theo số lần sai giảm dần, rồi số lần ôn tăng dần,
 * lấy nhóm đầu (2n từ) và bốc ngẫu nhiên n từ trong nhóm đó để mỗi lần chọn không giống hệt nhau.
 */
export function pickWeakWords(words: Word[], n: number, rng: Rng): Word[] {
  const reviews = (w: Word) => w.srs.correctCount + w.srs.incorrectCount;
  const ranked = [...words].sort(
    (a, b) => b.srs.incorrectCount - a.srs.incorrectCount || reviews(a) - reviews(b),
  );
  return shuffle(ranked.slice(0, n * 2), rng).slice(0, n);
}
