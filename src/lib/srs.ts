import type { SrsState, WordStatus } from '../types';

/**
 * Trạng thái ôn tập của một từ/mẫu câu. Lịch ôn do FSRS tính (xem fsrs.ts); file này chỉ chứa
 * các phép đọc trạng thái dùng cho giao diện: đến hạn hay chưa, từ mới, đã thuộc...
 */

/** Từ có độ bền trí nhớ (stability) từ chừng này ngày trở lên được xem là "đã thuộc". */
export const MASTERED_STABILITY_DAYS = 21;
const LEARNING_STATE = 1; // State của ts-fsrs
const REVIEW_STATE = 2;
const RELEARNING_STATE = 3;

export function initialSrs(): SrsState {
  return { box: 0, correctCount: 0, incorrectCount: 0 };
}

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Ghi nhận một lượt trả lời lần đầu (thống kê đúng/sai); lịch ôn do FSRS xử lý riêng. */
export function countAnswer(srs: SrsState, correct: boolean): SrsState {
  return correct ? { ...srs, correctCount: srs.correctCount + 1 } : { ...srs, incorrectCount: srs.incorrectCount + 1 };
}

export function hasBeenReviewed(srs: SrsState): boolean {
  return srs.correctCount + srs.incorrectCount > 0 || (srs.history?.length ?? 0) > 0;
}

/**
 * Đến hạn:
 * - thẻ đang học / học lại (hạn tính bằng phút trong ngày): đến hạn khi đã tới đúng giờ;
 * - thẻ đã nhớ (hạn tính bằng ngày): đến hạn từ đầu ngày hạn theo giờ địa phương, không phải đợi đúng giờ.
 */
export function isDue(srs: SrsState, now: Date): boolean {
  if (!hasBeenReviewed(srs) || !srs.nextReview) return false;
  const due = new Date(srs.nextReview);
  if (srs.fsrs && (srs.fsrs.state === LEARNING_STATE || srs.fsrs.state === RELEARNING_STATE)) {
    return due.getTime() <= now.getTime();
  }
  return dayKey(due) <= dayKey(now);
}

export function isMastered(srs: SrsState): boolean {
  return !!srs.fsrs && srs.fsrs.state === REVIEW_STATE && srs.fsrs.stability >= MASTERED_STABILITY_DAYS;
}

export function wordStatus(srs: SrsState, now: Date): WordStatus {
  if (!hasBeenReviewed(srs)) return 'new';
  if (isDue(srs, now)) return 'due';
  return isMastered(srs) ? 'mastered' : 'learning';
}
