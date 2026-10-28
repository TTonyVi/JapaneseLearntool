import type { KanjiNote, Question, QuestionType } from '../types';
import { QUESTION_TYPE_LABEL } from '../types';
import { isReadingCorrect } from './kana';

export interface Explanation {
  correct: boolean;
  correctOption: string;
  selectedOption: string;
  wordText: string;
  reading: string;
  meaning: string;
  /** Các nghĩa khác của từ (từ nhiều nghĩa). */
  otherMeanings: string[];
  kanji: KanjiNote[];
  hanVietCaveat?: string;
  exampleJa: string;
  /** Nhãn của dòng ví dụ: câu ngữ pháp điền/cách dùng thì đó chính là câu trong đề. */
  exampleLabel: string;
  exampleVi: string;
  note: string;
  /** Ngữ pháp: quy tắc kết hợp và các mẫu dễ nhầm. */
  connection: string;
  /** Ngữ pháp: câu ví dụ minh họa riêng (không phải đề bài), luôn hiện. */
  showcase?: { ja: string; vi: string; form: string };
  /** Câu đồng nghĩa: từ đồng nghĩa (đáp án đúng) kèm cách đọc và nghĩa. */
  synonym?: { text: string; reading: string; meaning: string };
  similar: string[];
  levelNote: string;
  wrongWhy?: string;
  typeLabel: string;
  unverifiedNotes: string[];
  /** Có phần thông tin bị giữ lại để không lộ đáp án các câu còn lại của cùng từ. */
  withheld: boolean;
}

/** Dựng phần giải thích cho cả đáp án đúng lẫn sai. */
export function buildExplanation(
  q: Question,
  selectedIndex: number,
  /** Loại các câu CHƯA làm của cùng từ (không tính câu hiện tại). */
  pending: ReadonlySet<QuestionType> = new Set(),
  /** Nội dung người dùng đã gõ (câu hỏi dạng gõ). */
  typed?: string,
): Explanation {
  const w = q.word;
  const isTyped = q.kind === 'typed';
  const selectedOption = isTyped ? (typed ?? '') : (q.options[selectedIndex] ?? '');
  const correct = isTyped ? selectedOption !== '' && isReadingCorrect(selectedOption, q.options[q.correctIndex]) : selectedIndex === q.correctIndex;
  const hasPending = pending.size > 0;
  // Cách đọc và nghĩa luôn được hiện, ở bất kỳ bước nào của bài.
  const showMeaning = true;
  const showReading = true;
  const showKanji = q.type === 'kanji' || !pending.has('kanji');
  // Câu điền chỗ trống / cách dùng: đề đã hiện sẵn câu ví dụ nên luôn hiện câu đầy đủ kèm bản dịch.
  const isFillLike = (t: QuestionType) => t === 'fill' || t === 'usage' || t === 'g_fill' || t === 'g_usage';
  const showExample = isFillLike(q.type) || ![...pending].some(isFillLike);
  // Ngữ pháp: cách kết hợp luôn hiện; mẫu dễ nhầm chỉ hiện sau khi đã làm câu so sánh.
  const showConnection = true;
  const showSimilar = q.type === 'g_compare' || !pending.has('g_compare');
  const showTranslation = showExample && showMeaning;
  const showNote = !hasPending;
  const kanji = showKanji ? w.kanji.filter((k) => k.char && k.hanViet) : [];
  const withheld =
    (!showKanji && w.kanji.length > 0) ||
    (!showExample && !!w.example.ja) ||
    (!showNote && !!w.note) ||
    (!showSimilar && !!w.grammar?.similar.length);

  let wrongWhy: string | undefined;
  if (!correct) {
    wrongWhy = isTyped
      ? `Bạn đã gõ 「${selectedOption}」; cách đọc đúng là 「${q.options[q.correctIndex]}」.`
      : q.optionNotes[selectedIndex] ??
      `「${selectedOption}」 không phù hợp: đáp án đúng là 「${q.options[q.correctIndex]}」 (${QUESTION_TYPE_LABEL[q.type].toLowerCase()}).`;
  }

  const unverifiedNotes: string[] = [];
  if (w.level === 'unverified') unverifiedNotes.push('Cấp độ JLPT của từ này chưa được xác minh.');
  for (const k of kanji) {
    if (k.unverified) unverifiedNotes.push(`Âm Hán Việt của 「${k.char}」 chưa được xác minh.`);
  }

  return {
    correct,
    correctOption: q.options[q.correctIndex],
    selectedOption,
    wordText: w.text,
    reading: showReading ? w.reading : '',
    meaning: showMeaning ? w.meaning : '',
    otherMeanings: (w.senses ?? []).map((s) => s.meaning).filter(Boolean),
    kanji,
    hanVietCaveat:
      kanji.length > 0
        ? 'Âm Hán Việt chỉ gợi ý nghĩa của từng chữ kanji, không phải lúc nào cũng là nghĩa của cả từ.'
        : undefined,
    exampleLabel: q.type === 'g_fill' || q.type === 'g_usage' ? 'Câu trong đề' : 'Ví dụ',
    exampleJa: showExample ? w.example.ja : '',
    exampleVi: showTranslation ? w.example.vi : '',
    note: showNote ? w.note : '',
    connection: showConnection ? (w.grammar?.connection ?? '') : '',
    showcase: w.grammar?.showcase,
    synonym:
      q.type === 'synonym'
        ? { text: q.options[q.correctIndex], reading: w.synonymReading ?? '', meaning: w.synonymMeaning ?? '' }
        : undefined,
    similar: showSimilar ? (w.grammar?.similar ?? []) : [],
    levelNote: w.level === 'unverified' ? 'JLPT: chưa xác minh' : `JLPT ${w.level}`,
    wrongWhy,
    typeLabel: QUESTION_TYPE_LABEL[q.type],
    unverifiedNotes,
    withheld,
  };
}
