import type { Attempt, Question, QuestionType, QuizMode, ReviewRating, Session, SkippedQuestion } from '../types';
import { newId, shuffle, type Rng } from './shuffle';
import { isReadingCorrect } from './kana';

/** Số lần phải làm lại sau mỗi lần trả lời sai (câu cách đọc cần luyện nhiều hơn). */
export const RETRIES_PER_WRONG: Record<QuestionType, number> = {
  meaning: 1,
  kanji: 1,
  reading: 2,
  fill: 1,
  usage: 1,
  synonym: 1,
  g_meaning: 1,
  g_connection: 1,
  g_fill: 1,
  g_usage: 1,
  g_compare: 1,
};

const originOf = (q: Question) => q.retryOf ?? q.id;

/**
 * Chèn các lần hỏi lại vào phần còn lại của bài: bản cuối ở cuối bài, các bản trước rải đều
 * trong phần còn lại, để hai lần hỏi lại của cùng một câu không đứng liền nhau
 * (trừ khi chỉ còn đúng các câu đó).
 */
export function placeRetries(tail: Question[], copies: Question[]): Question[] {
  if (copies.length === 0) return tail;
  const out = [...tail];
  const n = tail.length;
  copies.slice(0, -1).forEach((c, i) => {
    out.splice(Math.floor((n * (i + 1)) / copies.length) + i, 0, c);
  });
  out.push(copies[copies.length - 1]);
  return out;
}

/** Đẩy các câu cùng gốc không liền nhau (và không liền ngay sau câu vừa làm) khi còn có thể. */
export function spreadTail(prev: Question, tail: Question[]): Question[] {
  const pending = [...tail];
  const out: Question[] = [];
  let last = originOf(prev);
  while (pending.length > 0) {
    let idx = pending.findIndex((p) => originOf(p) !== last);
    if (idx === -1) idx = 0;
    const [p] = pending.splice(idx, 1);
    out.push(p);
    last = originOf(p);
  }
  return out;
}

export function createSession(
  questions: Question[],
  skipped: SkippedQuestion[],
  mode: QuizMode,
  now: Date = new Date(),
): Session {
  const iso = now.toISOString();
  return {
    id: newId(),
    mode,
    createdAt: iso,
    updatedAt: iso,
    questions: questions.map((q) => ({ ...q, id: newId() })),
    answers: [],
    seen: 0,
    status: 'active',
    skipped,
  };
}

/** Câu hiện tại, hoặc undefined nếu đã hết. */
export function currentQuestion(s: Session): Question | undefined {
  return s.questions[s.seen];
}

export function currentAnswer(s: Session) {
  const q = currentQuestion(s);
  return q ? s.answers.find((a) => a.questionId === q.id) : undefined;
}

export interface Score {
  total: number;
  answered: number;
  correct: number;
  remaining: number;
  accuracy: number;
  /** Số câu gốc và số câu đúng ngay lần đầu (không tính các lần làm lại). */
  firstTotal: number;
  firstCorrect: number;
  retries: number;
}

export function scoreOf(s: Session): Score {
  const correct = s.answers.filter((a) => a.correct).length;
  const answered = s.answers.length;
  const originals = s.questions.filter((q) => !q.retryOf);
  const originalIds = new Set(originals.map((q) => q.id));
  const first = s.answers.filter((a) => originalIds.has(a.questionId));
  return {
    firstTotal: originals.length,
    firstCorrect: first.filter((a) => a.correct).length,
    retries: s.questions.length - originals.length,
    total: s.questions.length,
    answered,
    correct,
    remaining: s.questions.length - answered,
    accuracy: answered === 0 ? 0 : correct / answered,
  };
}

export interface AnswerOutcome {
  session: Session;
  attempt?: Attempt;
  correct?: boolean;
}

/** Ghi nhận đáp án cho câu hiện tại. Không làm gì nếu câu đã được trả lời. */
export function answerCurrent(s: Session, selection: number | string, now: Date = new Date()): AnswerOutcome {
  const q = currentQuestion(s);
  if (!q || s.status !== 'active' || currentAnswer(s)) return { session: s };
  const typedQuestion = q.kind === 'typed';
  let selectedIndex = -1;
  let typed: string | undefined;
  let correct: boolean;
  if (typedQuestion) {
    if (typeof selection !== 'string' || !selection.trim()) return { session: s };
    typed = selection.trim();
    correct = isReadingCorrect(typed, q.options[q.correctIndex]);
  } else {
    if (typeof selection !== 'number' || selection < 0 || selection >= q.options.length) return { session: s };
    selectedIndex = selection;
    correct = selectedIndex === q.correctIndex;
  }
  const iso = now.toISOString();
  // Trả lời sai: thêm các lần hỏi lại vào cuối bài (cách đọc: 2 lần); bài chỉ kết thúc khi mọi câu đã đúng.
  const retries = correct
    ? []
    : Array.from({ length: RETRIES_PER_WRONG[q.type] }, () => ({
        ...reshuffleOptions(q),
        id: newId(),
        retryOf: q.retryOf ?? q.id,
      }));
  const head = s.questions.slice(0, s.seen + 1);
  const tail = s.questions.slice(s.seen + 1);
  const questions = [...head, ...spreadTail(q, placeRetries(tail, retries))];
  return {
    correct,
    session: {
      ...s,
      updatedAt: iso,
      questions,
      answers: [...s.answers, { questionId: q.id, selectedIndex, typed, correct, at: iso }],
    },
    attempt: {
      id: newId(),
      sessionId: s.id,
      wordId: q.wordId,
      wordText: q.word.text,
      type: q.type,
      correct,
      retry: q.retryOf !== undefined,
      at: iso,
    },
  };
}

/** Sang câu kế tiếp (chỉ khi câu hiện tại đã trả lời). Kết thúc phiên ở câu cuối. */
export function advance(s: Session, now: Date = new Date()): Session {
  if (!currentAnswer(s)) return s;
  const seen = s.seen + 1;
  return {
    ...s,
    seen,
    updatedAt: now.toISOString(),
    status: seen >= s.questions.length ? 'finished' : s.status,
  };
}

/** Bản sao câu hỏi với thứ tự đáp án được xáo lại (dùng khi luyện lại câu sai). */
export function reshuffleOptions(q: Question, rng: Rng = Math.random): Question {
  const order = shuffle(q.options.map((_, i) => i), rng);
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    optionNotes: order.map((i) => q.optionNotes[i]),
    correctIndex: order.indexOf(q.correctIndex),
  };
}

/**
 * Loại các câu của cùng từ mà người dùng CHƯA từng thấy đáp án (câu gốc chưa làm).
 * Các lần hỏi lại không được tính: đáp án của chúng đã được hiện ở lần sai trước,
 * nên phần giải thích của câu làm lại luôn được hiện đầy đủ.
 */
export function unseenTypesForWord(s: Session, q: Question): Set<QuestionType> {
  const answered = new Set(s.answers.map((a) => a.questionId));
  return new Set(
    s.questions
      .filter((x) => x.wordId === q.wordId && x.id !== q.id && !x.retryOf && !answered.has(x.id))
      .map((x) => x.type),
  );
}

/** Các câu gốc đã bị sai ở lần trả lời đầu tiên. */
export function wrongQuestions(s: Session): Question[] {
  const wrong = new Set(s.answers.filter((a) => !a.correct).map((a) => a.questionId));
  return s.questions.filter((q) => !q.retryOf && wrong.has(q.id));
}

/**
 * Điểm ôn FSRS của một từ trong bài: gộp mọi câu trả lời LẦN ĐẦU của từ đó (câu hỏi lại không tính).
 * Có câu sai → Again (không bao giờ là Hard khi người học thực sự không nhớ); còn lại lấy mức thấp nhất
 * trong các tự đánh giá (mặc định Good, nên Easy chỉ khi mọi câu đều được chọn "Dễ").
 */
export function wordGrade(s: Session, wordId: string): ReviewRating | undefined {
  const byId = new Map(s.questions.map((q) => [q.id, q]));
  const own = s.answers.filter((a) => {
    const q = byId.get(a.questionId);
    return q && q.wordId === wordId && q.retryOf === undefined;
  });
  if (own.length === 0) return undefined;
  if (own.some((a) => !a.correct)) return 1;
  return Math.min(...own.map((a) => a.rating ?? 3)) as ReviewRating;
}

/** Ghi điểm tự đánh giá cho một câu đã trả lời đúng. Câu sai hoặc chưa trả lời thì giữ nguyên. */
export function rateAnswer(s: Session, questionId: string, rating: 2 | 3 | 4, now: Date = new Date()): Session {
  const a = s.answers.find((x) => x.questionId === questionId);
  if (!a || !a.correct) return s;
  return {
    ...s,
    updatedAt: now.toISOString(),
    answers: s.answers.map((x) => (x.questionId === questionId ? { ...x, rating } : x)),
  };
}
