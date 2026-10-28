export type JlptLevel = 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'unverified';

export interface KanjiNote {
  char: string;
  hanViet: string;
  meaning?: string;
  unverified?: boolean;
}

export interface Example {
  ja: string;
  vi: string;
  /** Dạng của từ xuất hiện trong câu (vd. 染みて). Mặc định là chính từ. */
  form?: string;
}

/** Thẻ FSRS đã được tuần tự hóa (ngày giờ ở dạng ISO) để lưu vào IndexedDB / JSON. */
export interface FsrsCardData {
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  /** 0 New, 1 Learning, 2 Review, 3 Relearning (theo ts-fsrs). */
  state: number;
  last_review?: string;
}

/** Điểm tự đánh giá khi ôn (theo ts-fsrs): 1 Again, 2 Hard, 3 Good, 4 Easy. */
export type ReviewRating = 1 | 2 | 3 | 4;

/** Một lần ôn đã được ghi nhận (mỗi từ, mỗi bài làm tối đa một lần). */
export interface ReviewEntry {
  at: string;
  sessionId: string;
  rating: ReviewRating;
  /** Trạng thái thẻ sau lần ôn. */
  state: number;
  stability: number;
  difficulty: number;
  scheduledDays: number;
  /** Thẻ trước lần ôn này, dùng để tính lại khi người học đổi đánh giá trong cùng bài. */
  before: FsrsCardData;
}

export interface SrsState {
  /** Hộp Leitner của phiên bản cũ; không còn được cập nhật, chỉ giữ để tương thích dữ liệu/sao lưu cũ. */
  box: number;
  correctCount: number;
  incorrectCount: number;
  /** Phản chiếu từ thẻ FSRS để giao diện và sao lưu cũ vẫn đọc được. */
  lastReviewed?: string;
  nextReview?: string;
  /** Đã bỏ (Leitner cũ). */
  lastBoxUpDay?: string;
  /** Trạng thái FSRS; chưa có nghĩa là từ chưa từng được ôn. */
  fsrs?: FsrsCardData;
  history?: ReviewEntry[];
  /** 'leitner': thẻ được ước lượng từ lịch Leitner cũ (dữ liệu lịch sử không đầy đủ). */
  migrated?: 'leitner';
}

/** Một nghĩa của từ, kèm câu ví dụ và đáp án nhiễu riêng (để câu hỏi luôn nhất quán theo nghĩa). */
export interface Sense {
  meaning: string;
  example: Example;
  note: string;
  meaningDistractors: string[];
  fillDistractors: string[];
  wrongExamples: string[];
}

/** Một câu ví dụ ngữ pháp: `blank` là phần mẫu câu (đúng nguyên văn trong câu) sẽ bị che trong câu điền chỗ trống. */
export interface GrammarExample {
  ja: string;
  vi: string;
  blank?: string;
  wrongBlanks: string[];
}

/** Dữ liệu riêng của một mẫu ngữ pháp (lưu trong Word.grammar, Word.kind = 'grammar'). */
export interface GrammarData {
  /** Quy tắc kết hợp, vd. "V-ない (bỏ ない) + ざるを得ない". */
  connection: string;
  examples: GrammarExample[];
  meaningWrongs: string[];
  connectionPractice?: { base: string; correct: string; wrongs: string[] };
  usageWrongs: string[];
  comparison?: { other: string; correct: string; wrongs: string[] };
  /** Các mẫu dễ nhầm (hiển thị trong phần giải thích). */
  similar: string[];
  /** Bài trong giáo trình (vd. "Bài 3"), dùng để lọc khi luyện tập. */
  lesson?: string;
  /** Câu ví dụ minh họa luôn hiện trong phần giải thích, không dùng làm đề bài. */
  showcase?: { ja: string; vi: string; form: string };
}

export interface Word {
  id: string;
  /** Mặc định 'vocab'. 'grammar': text là mẫu câu, meaning là ý nghĩa, note là cách dùng. */
  kind?: 'vocab' | 'grammar';
  grammar?: GrammarData;
  /** Các nghĩa phụ (nghĩa chính là các trường meaning/example của từ). Khi tạo câu hỏi sẽ bốc ngẫu nhiên một nghĩa. */
  senses?: Sense[];
  text: string;
  reading: string;
  meaning: string;
  kanji: KanjiNote[];
  example: Example;
  note: string;
  level: JlptLevel;
  favorite: boolean;
  meaningDistractors: string[];
  readingDistractors: string[];
  fillDistractors: string[];
  wrongExamples: string[];
  /** Từ đồng nghĩa (đáp án đúng của câu hỏi đồng nghĩa) và các từ gây nhầm. */
  synonym?: string;
  /** Cách đọc hiragana và nghĩa tiếng Việt của từ đồng nghĩa (hiện trong phần giải thích). */
  synonymReading?: string;
  synonymMeaning?: string;
  synonymDistractors?: string[];
  createdAt: string;
  updatedAt: string;
  srs: SrsState;
  /** Nguồn nội dung: nhập tay, từ bộ mẫu demo, hoặc do AI tạo (sau đó có thể được sửa). */
  source?: 'manual' | 'sample' | 'ai';
  generationStatus?: 'generated' | 'needs_review' | 'manual';
  provider?: string;
  model?: string;
  contentUpdatedAt?: string;
}

export type VocabQuestionType = 'meaning' | 'kanji' | 'reading' | 'fill' | 'usage' | 'synonym';
export type GrammarQuestionType = 'g_meaning' | 'g_connection' | 'g_fill' | 'g_usage' | 'g_compare';
export type QuestionType = VocabQuestionType | GrammarQuestionType;
export type QuizMode = 'jlpt' | 'practical';
export type WordStatus = 'new' | 'learning' | 'mastered' | 'due';

export interface Question {
  id: string;
  /** Nếu có: đây là lần hỏi lại của câu gốc có id này (câu trả lời sai phải làm lại đến khi đúng). */
  retryOf?: string;
  /** 'typed': người dùng tự gõ đáp án (options[0] là đáp án đúng). Mặc định là trắc nghiệm. */
  kind?: 'choice' | 'typed';
  wordId: string;
  type: QuestionType;
  prompt: string;
  promptSub?: string;
  options: string[];
  correctIndex: number;
  /** Ghi chú giải thích cho từng đáp án (cùng thứ tự với options). */
  optionNotes: (string | undefined)[];
  /** Bản chụp từ vựng lúc tạo câu hỏi, để giải thích ổn định khi resume. */
  word: Word;
}

export interface SkippedQuestion {
  wordId: string;
  wordText: string;
  type: QuestionType;
  reason: string;
  /** false nếu AI/nhập thêm dữ liệu cũng không giúp được (vd. từ không có kanji). */
  fixable?: boolean;
}

export interface SessionAnswer {
  questionId: string;
  /** -1 khi trả lời bằng cách gõ. */
  selectedIndex: number;
  /** Nội dung người dùng đã gõ (câu hỏi dạng typed). */
  typed?: string;
  correct: boolean;
  at: string;
  /** Điểm tự đánh giá tùy chọn khi trả lời đúng (2 Khó, 3 Tốt, 4 Dễ). Trả lời sai luôn là Again. */
  rating?: 2 | 3 | 4;
}

export interface Session {
  id: string;
  mode: QuizMode;
  createdAt: string;
  updatedAt: string;
  questions: Question[];
  answers: SessionAnswer[];
  /** Số câu đã hoàn tất (đã bấm "Câu tiếp theo"). */
  seen: number;
  status: 'active' | 'finished' | 'abandoned';
  skipped: SkippedQuestion[];
}

export interface Attempt {
  id: string;
  sessionId: string;
  wordId: string;
  wordText: string;
  type: QuestionType;
  correct: boolean;
  /** Lần làm lại sau khi sai trong cùng phiên; không tính vào độ chính xác. */
  retry?: boolean;
  at: string;
}

export interface AppData {
  words: Word[];
  sessions: Session[];
  attempts: Attempt[];
}

export const QUESTION_TYPES: VocabQuestionType[] = ['meaning', 'kanji', 'reading', 'fill', 'usage', 'synonym'];
export const GRAMMAR_QUESTION_TYPES: GrammarQuestionType[] = ['g_meaning', 'g_connection', 'g_fill', 'g_usage', 'g_compare'];
export const isGrammarType = (t: QuestionType): t is GrammarQuestionType => t.startsWith('g_');

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  meaning: 'Nghĩa tiếng Việt',
  kanji: 'Kanji / Hán Việt',
  reading: 'Cách đọc hiragana',
  fill: 'Điền vào chỗ trống',
  usage: 'Cách dùng / ngữ cảnh',
  synonym: 'Từ đồng nghĩa',
  g_meaning: 'Ngữ pháp: ý nghĩa',
  g_connection: 'Ngữ pháp: cách kết hợp',
  g_fill: 'Ngữ pháp: điền mẫu câu',
  g_usage: 'Ngữ pháp: cách dùng',
  g_compare: 'Ngữ pháp: so sánh mẫu gần nghĩa',
};
