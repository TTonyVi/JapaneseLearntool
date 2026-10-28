import type {
  AppData,
  Attempt,
  FsrsCardData,
  GrammarData,
  Question,
  QuestionType,
  ReviewEntry,
  ReviewRating,
  Sense,
  Session,
  SrsState,
  Word,
} from '../types';
import { GRAMMAR_QUESTION_TYPES, QUESTION_TYPES } from '../types';
import { normalizeText } from './words';
import { migrateLeitnerSrs } from './fsrs';

export const BACKUP_APP = 'japanese-vocab-trainer';
/** 2: thêm trạng thái FSRS (srs.fsrs, srs.history) và điểm tự đánh giá của câu trả lời. Bản 1 vẫn nhập được. */
export const BACKUP_VERSION = 2;

export interface BackupFile extends AppData {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
}

export function exportBackup(data: AppData, now: Date = new Date()): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), ...data };
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const num = (v: unknown, fallback = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const optStr = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);
const isIso = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));

const LEVELS = ['N1', 'N2', 'N3', 'N4', 'N5', 'unverified'] as const;
const SOURCES = ['manual', 'sample', 'ai'] as const;
const GEN_STATUS = ['generated', 'needs_review', 'manual'] as const;

function parseWord(raw: unknown, where: string, errors: string[]): Word | null {
  if (!isObj(raw)) {
    errors.push(`${where}: không phải đối tượng.`);
    return null;
  }
  const id = str(raw.id);
  const text = normalizeText(str(raw.text));
  if (!id || !text) {
    errors.push(`${where}: thiếu "id" hoặc "text".`);
    return null;
  }
  const ex = isObj(raw.example) ? raw.example : {};
  const srs = isObj(raw.srs) ? raw.srs : {};
  const now = new Date().toISOString();
  return {
    id,
    text,
    reading: str(raw.reading),
    meaning: str(raw.meaning),
    kanji: Array.isArray(raw.kanji)
      ? raw.kanji.filter(isObj).map((k) => ({
          char: str(k.char),
          hanViet: str(k.hanViet),
          meaning: optStr(k.meaning),
          unverified: k.unverified === true ? true : undefined,
        }))
      : [],
    example: { ja: str(ex.ja), vi: str(ex.vi), form: optStr(ex.form) },
    note: str(raw.note),
    kind: raw.kind === 'grammar' ? 'grammar' : undefined,
    grammar: raw.kind === 'grammar' ? parseGrammar(raw.grammar) : undefined,
    senses: parseSenses(raw.senses),
    level: LEVELS.find((l) => l === raw.level) ?? 'unverified',
    favorite: raw.favorite === true,
    meaningDistractors: strArr(raw.meaningDistractors),
    readingDistractors: strArr(raw.readingDistractors),
    fillDistractors: strArr(raw.fillDistractors),
    wrongExamples: strArr(raw.wrongExamples),
    synonym: optStr(raw.synonym),
    synonymReading: optStr(raw.synonymReading),
    synonymMeaning: optStr(raw.synonymMeaning),
    synonymDistractors: Array.isArray(raw.synonymDistractors) ? strArr(raw.synonymDistractors) : undefined,
    createdAt: isIso(raw.createdAt) ? raw.createdAt : now,
    updatedAt: isIso(raw.updatedAt) ? raw.updatedAt : now,
    srs: parseSrs(srs),
    source: SOURCES.find((s) => s === raw.source),
    generationStatus: GEN_STATUS.find((s) => s === raw.generationStatus),
    provider: optStr(raw.provider),
    model: optStr(raw.model),
    contentUpdatedAt: isIso(raw.contentUpdatedAt) ? raw.contentUpdatedAt : undefined,
  };
}

function parseCard(raw: unknown): FsrsCardData | undefined {
  if (!isObj(raw) || !isIso(raw.due)) return undefined;
  const state = Math.floor(num(raw.state, -1));
  if (state < 0 || state > 3) return undefined;
  return {
    due: raw.due,
    stability: Math.max(0, num(raw.stability)),
    difficulty: Math.min(10, Math.max(0, num(raw.difficulty))),
    elapsed_days: Math.max(0, num(raw.elapsed_days)),
    scheduled_days: Math.max(0, num(raw.scheduled_days)),
    learning_steps: Math.max(0, Math.floor(num(raw.learning_steps))),
    reps: Math.max(0, Math.floor(num(raw.reps))),
    lapses: Math.max(0, Math.floor(num(raw.lapses))),
    state,
    last_review: isIso(raw.last_review) ? raw.last_review : undefined,
  };
}

function parseSrs(srs: Obj): SrsState {
  const history = (Array.isArray(srs.history) ? srs.history : []).filter(isObj).flatMap((h): ReviewEntry[] => {
    const before = parseCard(h.before);
    const rating = Math.floor(num(h.rating));
    if (!before || !isIso(h.at) || !str(h.sessionId) || rating < 1 || rating > 4) return [];
    return [
      {
        at: h.at,
        sessionId: str(h.sessionId),
        rating: rating as ReviewRating,
        state: Math.floor(num(h.state)),
        stability: num(h.stability),
        difficulty: num(h.difficulty),
        scheduledDays: num(h.scheduledDays),
        before,
      },
    ];
  });
  const parsed: SrsState = {
    box: Math.max(0, Math.floor(num(srs.box))),
    correctCount: Math.max(0, Math.floor(num(srs.correctCount))),
    incorrectCount: Math.max(0, Math.floor(num(srs.incorrectCount))),
    lastReviewed: isIso(srs.lastReviewed) ? srs.lastReviewed : undefined,
    nextReview: isIso(srs.nextReview) ? srs.nextReview : undefined,
    lastBoxUpDay: optStr(srs.lastBoxUpDay),
    fsrs: parseCard(srs.fsrs),
    history: history.length ? history : undefined,
    migrated: srs.migrated === 'leitner' ? 'leitner' : undefined,
  };
  // Bản sao lưu của phiên bản Leitner cũ: ước lượng thẻ FSRS (xem fsrs.ts).
  return migrateLeitnerSrs(parsed);
}

function parseGrammar(raw: unknown): GrammarData | undefined {
  if (!isObj(raw)) return undefined;
  const cp = isObj(raw.connectionPractice) ? raw.connectionPractice : null;
  const cmp = isObj(raw.comparison) ? raw.comparison : null;
  return {
    connection: str(raw.connection),
    examples: (Array.isArray(raw.examples) ? raw.examples : []).filter(isObj).flatMap((e) =>
      str(e.ja) ? [{ ja: str(e.ja), vi: str(e.vi), blank: optStr(e.blank), wrongBlanks: strArr(e.wrongBlanks) }] : [],
    ),
    meaningWrongs: strArr(raw.meaningWrongs),
    connectionPractice:
      cp && str(cp.base) && str(cp.correct)
        ? { base: str(cp.base), correct: str(cp.correct), wrongs: strArr(cp.wrongs) }
        : undefined,
    usageWrongs: strArr(raw.usageWrongs),
    comparison:
      cmp && str(cmp.other) && str(cmp.correct)
        ? { other: str(cmp.other), correct: str(cmp.correct), wrongs: strArr(cmp.wrongs) }
        : undefined,
    similar: strArr(raw.similar),
    lesson: optStr(raw.lesson),
    showcase:
      isObj(raw.showcase) && str(raw.showcase.ja)
        ? { ja: str(raw.showcase.ja), vi: str(raw.showcase.vi), form: str(raw.showcase.form) }
        : undefined,
  };
}

function parseSenses(raw: unknown): Sense[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out = raw.filter(isObj).flatMap((s) => {
    const ex = isObj(s.example) ? s.example : {};
    const meaning = str(s.meaning);
    const ja = str(ex.ja);
    if (!meaning || !ja) return [];
    return [
      {
        meaning,
        example: { ja, vi: str(ex.vi), form: optStr(ex.form) },
        note: str(s.note),
        meaningDistractors: strArr(s.meaningDistractors),
        fillDistractors: strArr(s.fillDistractors),
        wrongExamples: strArr(s.wrongExamples),
      },
    ];
  });
  return out.length > 0 ? out : undefined;
}

const isType = (v: unknown): v is QuestionType =>
  (QUESTION_TYPES as string[]).includes(v as string) || (GRAMMAR_QUESTION_TYPES as string[]).includes(v as string);

function parseQuestion(raw: unknown, where: string, errors: string[]): Question | null {
  if (!isObj(raw)) {
    errors.push(`${where}: không phải đối tượng.`);
    return null;
  }
  const word = parseWord(raw.word, `${where}.word`, errors);
  const options = strArr(raw.options);
  const correctIndex = num(raw.correctIndex, -1);
  const kind = raw.kind === 'typed' ? 'typed' : 'choice';
  const minOptions = kind === 'typed' ? 1 : 2;
  if (!word || !str(raw.id) || !isType(raw.type) || options.length < minOptions || correctIndex < 0 || correctIndex >= options.length) {
    errors.push(`${where}: câu hỏi không hợp lệ (thiếu id/type/options hoặc correctIndex ngoài phạm vi).`);
    return null;
  }
  const notes = Array.isArray(raw.optionNotes) ? raw.optionNotes : [];
  return {
    id: str(raw.id),
    retryOf: optStr(raw.retryOf),
    kind,
    wordId: str(raw.wordId, word.id),
    type: raw.type,
    prompt: str(raw.prompt),
    promptSub: optStr(raw.promptSub),
    options,
    correctIndex,
    optionNotes: options.map((_, i) => (typeof notes[i] === 'string' ? (notes[i] as string) : undefined)),
    word,
  };
}

function parseSession(raw: unknown, where: string, errors: string[]): Session | null {
  if (!isObj(raw) || !str(raw.id) || !Array.isArray(raw.questions)) {
    errors.push(`${where}: phiên học không hợp lệ.`);
    return null;
  }
  const before = errors.length;
  const questions = raw.questions
    .map((q, i) => parseQuestion(q, `${where}.questions[${i}]`, errors))
    .filter((q): q is Question => q !== null);
  if (errors.length > before) return null;
  const ids = new Set(questions.map((q) => q.id));
  const now = new Date().toISOString();
  const answers = (Array.isArray(raw.answers) ? raw.answers : [])
    .filter(isObj)
    .filter((a) => ids.has(str(a.questionId)))
    .map((a) => ({
      questionId: str(a.questionId),
      selectedIndex: num(a.selectedIndex, -1),
      typed: optStr(a.typed),
      correct: a.correct === true,
      at: isIso(a.at) ? a.at : now,
      rating: ([2, 3, 4] as const).find((r) => r === a.rating),
    }));
  return {
    id: str(raw.id),
    mode: raw.mode === 'practical' ? 'practical' : 'jlpt',
    createdAt: isIso(raw.createdAt) ? raw.createdAt : now,
    updatedAt: isIso(raw.updatedAt) ? raw.updatedAt : now,
    questions,
    answers,
    seen: Math.min(Math.max(0, Math.floor(num(raw.seen))), questions.length),
    status: raw.status === 'finished' || raw.status === 'abandoned' ? raw.status : 'active',
    skipped: [],
  };
}

function parseAttempt(raw: unknown, where: string, errors: string[]): Attempt | null {
  if (!isObj(raw) || !str(raw.id) || !isType(raw.type) || typeof raw.correct !== 'boolean' || !isIso(raw.at)) {
    errors.push(`${where}: lượt làm bài không hợp lệ.`);
    return null;
  }
  return {
    id: str(raw.id),
    sessionId: str(raw.sessionId),
    wordId: str(raw.wordId),
    wordText: str(raw.wordText),
    type: raw.type,
    correct: raw.correct,
    retry: raw.retry === true ? true : undefined,
    at: raw.at,
  };
}

export type ParseResult = { ok: true; data: AppData } | { ok: false; errors: string[] };

/** Kiểm tra nội dung JSON (đã parse) của file sao lưu. */
export function validateBackup(json: unknown): ParseResult {
  if (!isObj(json)) return { ok: false, errors: ['File không phải là một đối tượng JSON.'] };
  if (json.app !== BACKUP_APP) {
    return { ok: false, errors: ['File không phải bản sao lưu của ứng dụng này (thiếu app = "japanese-vocab-trainer").'] };
  }
  if (typeof json.version !== 'number' || json.version > BACKUP_VERSION) {
    return { ok: false, errors: [`Phiên bản sao lưu không được hỗ trợ: ${String(json.version)}.`] };
  }
  if (!Array.isArray(json.words)) return { ok: false, errors: ['Thiếu danh sách "words".'] };
  const errors: string[] = [];
  const words = json.words.map((w, i) => parseWord(w, `words[${i}]`, errors));
  const sessions = (Array.isArray(json.sessions) ? json.sessions : []).map((s, i) => parseSession(s, `sessions[${i}]`, errors));
  const attempts = (Array.isArray(json.attempts) ? json.attempts : []).map((a, i) => parseAttempt(a, `attempts[${i}]`, errors));
  if (errors.length > 0) return { ok: false, errors: errors.slice(0, 10) };
  return {
    ok: true,
    data: { words: words as Word[], sessions: sessions as Session[], attempts: attempts as Attempt[] },
  };
}

export function parseBackupText(text: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['File không phải JSON hợp lệ.'] };
  }
  return validateBackup(json);
}

export interface MergeReport {
  addedWords: number;
  skippedDuplicates: string[];
  updatedWords: number;
  addedSessions: number;
  addedAttempts: number;
}

/**
 * Gộp dữ liệu nhập vào dữ liệu hiện có (không xóa gì):
 * - Từ trùng id: giữ bản có updatedAt mới hơn.
 * - Từ khác id nhưng trùng chữ viết: không thêm, gắn lịch sử vào từ hiện có.
 */
export function mergeData(current: AppData, incoming: AppData): { data: AppData; report: MergeReport } {
  const words = new Map(current.words.map((w) => [w.id, w]));
  const idByText = new Map(current.words.map((w) => [normalizeText(w.text), w.id]));
  const remap = new Map<string, string>();
  const report: MergeReport = { addedWords: 0, skippedDuplicates: [], updatedWords: 0, addedSessions: 0, addedAttempts: 0 };

  for (const w of incoming.words) {
    const existing = words.get(w.id);
    if (existing) {
      if (w.updatedAt > existing.updatedAt) {
        words.set(w.id, w);
        report.updatedWords++;
      }
      continue;
    }
    const sameText = idByText.get(normalizeText(w.text));
    if (sameText) {
      remap.set(w.id, sameText);
      report.skippedDuplicates.push(w.text);
      continue;
    }
    words.set(w.id, w);
    idByText.set(normalizeText(w.text), w.id);
    report.addedWords++;
  }

  const sessionIds = new Set(current.sessions.map((s) => s.id));
  const sessions = [...current.sessions];
  for (const s of incoming.sessions) {
    if (sessionIds.has(s.id)) continue;
    sessions.push({ ...s, questions: s.questions.map((q) => ({ ...q, wordId: remap.get(q.wordId) ?? q.wordId })) });
    report.addedSessions++;
  }

  const attemptIds = new Set(current.attempts.map((a) => a.id));
  const attempts = [...current.attempts];
  for (const a of incoming.attempts) {
    if (attemptIds.has(a.id)) continue;
    attempts.push({ ...a, wordId: remap.get(a.wordId) ?? a.wordId });
    report.addedAttempts++;
  }

  return { data: { words: [...words.values()], sessions, attempts }, report };
}
