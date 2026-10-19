import type { Word } from '../types';

/** Số thứ tự ①②③… hoặc 1 2 3… ở cuối tên mẫu trùng (vd. 〜によって④). */
const SENSE_SUFFIX = /[①-⑳\d]+$/;

/** Tên mẫu câu không kèm số thứ tự, dùng trong đề bài (số thứ tự chỉ để phân biệt các thẻ). */
export const patternLabel = (w: Word): string => w.text.replace(SENSE_SUFFIX, '').trim();

/**
 * Mẫu nhiều nghĩa (tên có số thứ tự) không thể hỏi bằng tên + số: phải đưa vào một câu hoàn chỉnh
 * để xác định đúng nghĩa/cách dùng. Câu tham chiếu là ví dụ minh họa riêng của mẫu (không dùng làm đề điền chỗ trống).
 */
export function senseReference(w: Word): { ja: string; vi: string; form: string } | undefined {
  if (!SENSE_SUFFIX.test(w.text)) return undefined;
  return w.grammar?.showcase;
}
