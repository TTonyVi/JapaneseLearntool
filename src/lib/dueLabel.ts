import type { SrsState, Word } from '../types';
import { dayKey, isDue } from './srs';

const DAY = 24 * 3600 * 1000;

/** Mô tả hạn ôn bằng tiếng Việt: "quá hạn 3 ngày", "đến hạn hôm nay", "quay lại sau 5 phút", "ngày mai"... */
export function describeDue(srs: SrsState, now: Date): string {
  if (!srs.nextReview) return '—';
  const due = new Date(srs.nextReview);
  const learning = srs.fsrs?.state === 1 || srs.fsrs?.state === 3;
  if (learning) {
    const mins = Math.round((due.getTime() - now.getTime()) / 60000);
    if (mins <= 0) return 'đến hạn ngay';
    return `quay lại sau ${mins} phút`;
  }
  const days = Math.round(
    (new Date(dayKey(due) + 'T00:00:00').getTime() - new Date(dayKey(now) + 'T00:00:00').getTime()) / DAY,
  );
  if (days < 0) return `quá hạn ${-days} ngày`;
  if (days === 0) return 'đến hạn hôm nay';
  if (days === 1) return 'ngày mai';
  return `sau ${days} ngày`;
}

/** Các từ đến hạn, hạn cũ nhất trước. */
export function dueWords(words: Word[], now: Date): Word[] {
  return words
    .filter((w) => isDue(w.srs, now))
    .sort((a, b) => (a.srs.nextReview ?? '').localeCompare(b.srs.nextReview ?? ''));
}

/** Từ sẽ đến hạn trong `hours` giờ tới (chưa đến hạn lúc này), để biết lúc nào nên quay lại. */
export function dueSoon(words: Word[], now: Date, hours = 24): Word[] {
  const end = now.getTime() + hours * 3600 * 1000;
  return words
    .filter((w) => w.srs.nextReview && !isDue(w.srs, now) && new Date(w.srs.nextReview).getTime() <= end)
    .sort((a, b) => (a.srs.nextReview ?? '').localeCompare(b.srs.nextReview ?? ''));
}
