import type { SrsState, WordStatus } from '../types';

/**
 * Lịch ôn tập đơn giản kiểu Leitner (không tuyên bố là tối ưu):
 * - Trả lời sai: về box 0, đến hạn ôn ngay.
 * - Trả lời đúng: box +1 (tối đa 5), lần ôn kế tiếp sau INTERVAL_DAYS[box] ngày.
 * - Mỗi từ chỉ được tăng box tối đa một lần mỗi ngày (một phiên có tới 5 câu cho cùng một từ).
 * - Box >= MASTERED_BOX được xem là "thuộc".
 */
export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];
export const MAX_BOX = INTERVAL_DAYS.length - 1;
export const MASTERED_BOX = 4;

export function initialSrs(): SrsState {
  return { box: 0, correctCount: 0, incorrectCount: 0 };
}

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function addDays(d: Date, days: number): Date {
  const r = new Date(d.getTime());
  r.setDate(r.getDate() + days);
  return r;
}

export function applyAnswer(srs: SrsState, correct: boolean, now: Date): SrsState {
  const base: SrsState = { ...srs, lastReviewed: now.toISOString() };
  if (!correct) {
    return {
      ...base,
      box: 0,
      incorrectCount: srs.incorrectCount + 1,
      nextReview: now.toISOString(),
      lastBoxUpDay: undefined,
    };
  }
  const today = dayKey(now);
  const next: SrsState = { ...base, correctCount: srs.correctCount + 1 };
  if (srs.lastBoxUpDay === today && srs.nextReview) return next;
  const box = Math.min(srs.box + 1, MAX_BOX);
  return {
    ...next,
    box,
    nextReview: addDays(now, INTERVAL_DAYS[box]).toISOString(),
    lastBoxUpDay: today,
  };
}

export function hasBeenReviewed(srs: SrsState): boolean {
  return srs.correctCount + srs.incorrectCount > 0;
}

export function isDue(srs: SrsState, now: Date): boolean {
  return hasBeenReviewed(srs) && !!srs.nextReview && new Date(srs.nextReview).getTime() <= now.getTime();
}

export function wordStatus(srs: SrsState, now: Date): WordStatus {
  if (!hasBeenReviewed(srs)) return 'new';
  if (isDue(srs, now)) return 'due';
  return srs.box >= MASTERED_BOX ? 'mastered' : 'learning';
}
