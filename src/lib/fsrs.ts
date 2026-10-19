import { FSRS, createEmptyCard, generatorParameters, type Card, type CardInput, type Grade } from 'ts-fsrs';
import type { FsrsCardData, ReviewEntry, ReviewRating, SrsState } from '../types';

/**
 * Lập lịch ôn bằng FSRS (thư viện ts-fsrs, bản chính thức của open-spaced-repetition).
 *
 * Quy ước của ứng dụng:
 * - Một thẻ cho mỗi từ/mẫu câu. Mỗi BÀI LÀM chỉ tạo đúng một lần ôn cho mỗi từ (gộp các câu lần đầu của từ đó),
 *   nên làm lại câu sai hoặc tải lại trang không ghi nhận trùng.
 * - Không dùng fuzz (kết quả lặp lại được). Có bước học trong ngày: từ mới hoặc từ quên quay lại sau 1–10 phút.
 * - Tính theo thời điểm thực tế người học trả lời, không theo số lần mở app.
 */
export const DESIRED_RETENTION = 0.9;

/** Bước học trong ngày: thẻ mới/quên quay lại sau vài phút rồi mới "tốt nghiệp" sang lịch theo ngày. */
export const LEARNING_STEPS = ['1m', '10m'] as const;
export const RELEARNING_STEPS = ['10m'] as const;

const scheduler = new FSRS(
  generatorParameters({
    request_retention: DESIRED_RETENTION,
    enable_fuzz: false,
    enable_short_term: true,
    learning_steps: [...LEARNING_STEPS],
    relearning_steps: [...RELEARNING_STEPS],
  }),
);

export const toCardData = (c: Card): FsrsCardData => ({
  due: c.due.toISOString(),
  stability: c.stability,
  difficulty: c.difficulty,
  elapsed_days: c.elapsed_days,
  scheduled_days: c.scheduled_days,
  learning_steps: c.learning_steps,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state,
  last_review: c.last_review?.toISOString(),
});

const MS_DAY = 24 * 3600 * 1000;

/**
 * Ghi nhận (hoặc tính lại) lần ôn của một từ trong một bài làm.
 * Gọi lại với cùng `sessionId` sẽ thay thế lần ôn đó (vd. khi người học đổi đánh giá) thay vì cộng thêm;
 * lần ôn thay thế luôn bắt đầu từ thẻ trước đó và giữ nguyên thời điểm ôn đầu tiên.
 */
export function scheduleReview(srs: SrsState, rating: ReviewRating, sessionId: string, now: Date): SrsState {
  const history = srs.history ?? [];
  const idx = history.findIndex((h) => h.sessionId === sessionId);
  let before: FsrsCardData;
  let at: string;
  let kept: ReviewEntry[];
  if (idx >= 0) {
    // Chỉ tính lại được khi đó là lần ôn mới nhất; nếu đã có lần ôn sau thì giữ nguyên lịch hiện tại.
    if (idx !== history.length - 1) return srs;
    before = history[idx].before;
    at = history[idx].at;
    kept = history.slice(0, idx);
  } else {
    before = srs.fsrs ?? toCardData(createEmptyCard(now));
    at = now.toISOString();
    kept = history;
  }
  const { card } = scheduler.next(before as CardInput, at, rating as Grade);
  const data = toCardData(card);
  const entry: ReviewEntry = {
    at,
    sessionId,
    rating,
    state: data.state,
    stability: data.stability,
    difficulty: data.difficulty,
    scheduledDays: data.scheduled_days,
    before,
  };
  return { ...srs, fsrs: data, history: [...kept, entry], lastReviewed: at, nextReview: data.due };
}

/**
 * Dữ liệu từ phiên bản Leitner cũ không có độ bền hay độ khó, nên thẻ FSRS chỉ được ƯỚC LƯỢNG:
 * - độ bền = khoảng cách ngày đã lên lịch lần gần nhất (ở mức nhớ 90% khoảng cách ≈ độ bền);
 * - độ khó tăng theo tỉ lệ trả lời sai trong lịch sử;
 * - giữ nguyên ngày hạn cũ để không dồn việc hay bỏ sót từ đến hạn.
 * Các lần ôn sau đó là dữ liệu thật và FSRS sẽ tự hiệu chỉnh dần.
 */
export function migrateLeitnerSrs(srs: SrsState): SrsState {
  const reviews = srs.correctCount + srs.incorrectCount;
  if (srs.fsrs || reviews === 0 || !srs.lastReviewed) return srs;
  const last = new Date(srs.lastReviewed);
  const due = new Date(srs.nextReview ?? srs.lastReviewed);
  const scheduled = Math.max(0, Math.round((due.getTime() - last.getTime()) / MS_DAY));
  const wrongRatio = srs.incorrectCount / reviews;
  const card: FsrsCardData = {
    due: due.toISOString(),
    stability: Math.max(0.5, scheduled || 0.5),
    difficulty: Math.min(10, Math.max(1, 5 + 5 * wrongRatio)),
    elapsed_days: 0,
    scheduled_days: scheduled,
    learning_steps: 0,
    reps: Math.max(1, srs.box),
    lapses: srs.incorrectCount > 0 ? 1 : 0,
    state: 2,
    last_review: last.toISOString(),
  };
  return { ...srs, fsrs: card, migrated: 'leitner' };
}
