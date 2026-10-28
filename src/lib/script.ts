// Kiểm tra kiểu chữ của đáp án nhiễu trong câu điền chỗ trống.

const KANJI = /[一-鿿々]/;
const KATAKANA_ONLY = /^[ァ-ヺー]+[ぁ-ゖ]*$/; // スムーズに, リラックスする
/**
 * Từ tượng thanh / tượng hình vốn thường viết bằng kana: lặp âm (じわじわ, どんどん),
 * dạng XっYり (はっきり, うっかり), XんYり (のんびり), có thể kèm と/に.
 */
const MIMETIC = /^(?:([ぁ-ゖ]{1,3})\1|[ぁ-ゖ]っ[ぁ-ゖ]り|[ぁ-ゖ]{1,2}ん[ぁ-ゖ]{1,2}り)[とに]?$/;

export const hasKanji = (t: string): boolean => KANJI.test(t);

/**
 * Đáp án đúng có kanji thì đáp án nhiễu cũng phải viết theo chính tả thường dùng: bản toàn hiragana của một từ
 * có kanji (にらんで thay cho 睨んで) bị loại vì nhìn kiểu chữ là đoán được đáp án. Ngoại lệ: từ tượng thanh/tượng hình
 * và từ katakana, vốn thường không viết bằng kanji.
 */
export function matchesScript(correct: string, distractor: string): boolean {
  if (!hasKanji(correct) || hasKanji(distractor)) return true;
  return MIMETIC.test(distractor) || KATAKANA_ONLY.test(distractor);
}
