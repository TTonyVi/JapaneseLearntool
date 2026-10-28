// Lớp gọi Gemini phía server. Chỉ file này biết chi tiết về nhà cung cấp.
// Khóa API chỉ được truyền qua tham số (lấy từ biến môi trường), không bao giờ đưa vào thông báo lỗi.

export const MAX_BATCH = 5;
export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
export const TIMEOUT_MS = 90_000;

const STR = { type: 'STRING' };
const BOOL = { type: 'BOOLEAN' };
const STRS = { type: 'ARRAY', items: STR };
const obj = (properties, required) => ({ type: 'OBJECT', properties, required: required ?? Object.keys(properties) });

/** Schema ép Gemini trả JSON đúng cấu trúc (giảm lỗi cú pháp). Validate đầy đủ vẫn nằm ở phía ứng dụng. */
export const RESPONSE_SCHEMA = obj({
  items: {
    type: 'ARRAY',
    items: obj(
      {
        word: STR,
        readingHiragana: STR,
        vietnameseMeaning: STR,
        kanjiNotes: { type: 'ARRAY', items: obj({ kanji: STR, hanViet: STR, meaningVi: STR, verified: BOOL }) },
        jlptLevel: STR,
        jlptLevelVerified: BOOL,
        exampleSentenceJa: STR,
        exampleSentenceVi: STR,
        exampleFormInSentence: STR,
        usageNoteVi: STR,
        extraSenses: {
          type: 'ARRAY',
          items: obj({
            vietnameseMeaning: STR,
            exampleSentenceJa: STR,
            exampleSentenceVi: STR,
            exampleFormInSentence: STR,
            usageNoteVi: STR,
            wrongMeanings: STRS,
            wrongFillOptions: STRS,
            wrongUsageSentences: STRS,
          }),
        },
        synonymJa: STR,
        synonymReading: STR,
        synonymMeaningVi: STR,
        // Giới hạn cứng để model lite không bị lặp vô hạn ở danh sách này.
        wrongSynonyms: { type: 'ARRAY', items: STR, maxItems: 3 },
        questions: {
          type: 'ARRAY',
          items: obj({
            type: STR,
            questionText: STR,
            options: { type: 'ARRAY', items: obj({ id: STR, text: STR }) },
            correctOptionId: STR,
            explanationVi: STR,
          }),
        },
        generationStatus: STR,
      },
      ['word', 'readingHiragana', 'vietnameseMeaning', 'kanjiNotes', 'exampleSentenceJa', 'exampleSentenceVi', 'usageNoteVi', 'synonymJa', 'synonymReading', 'synonymMeaningVi', 'wrongSynonyms', 'questions'],
    ),
  },
});

const GRAMMAR_ITEM = obj(
  {
    pattern: STR,
    meaningVi: STR,
    connectionVi: STR,
    usageVi: STR,
    jlptLevel: STR,
    jlptLevelVerified: BOOL,
    examples: {
      type: 'ARRAY',
      items: obj({ ja: STR, vi: STR, blank: STR, wrongBlanks: STRS }),
    },
    meaningWrongs: STRS,
    connectionPractice: obj({ base: STR, correct: STR, wrongs: STRS }),
    usageWrongs: STRS,
    comparison: obj({ other: STR, correct: STR, wrongs: STRS }),
    similarPatterns: STRS,
  },
  ['pattern', 'meaningVi', 'connectionVi', 'usageVi', 'examples', 'meaningWrongs', 'connectionPractice', 'usageWrongs'],
);

export const GRAMMAR_SCHEMA = obj({ items: { type: 'ARRAY', items: GRAMMAR_ITEM } });

/**
 * Prompt ngữ pháp. Người dùng có thể đã nhập sẵn ý nghĩa/cách dùng (hints): phải coi đó là nguồn đúng,
 * AI chỉ bổ sung ví dụ và câu hỏi dựa trên đó.
 * @param {string[]} patterns
 * @param {Record<string, string[]>} [repairNotes]
 */
export function buildGrammarPrompt(patterns, repairNotes) {
  const lines = [
    'Bạn là trợ lý tạo nội dung học NGỮ PHÁP tiếng Nhật cho người Việt đang luyện thi JLPT N2.',
    'Với MỖI mẫu ngữ pháp trong danh sách, trả về một mục JSON. Chỉ trả về JSON, không kèm giải thích.',
    'Trường của mỗi mục:',
    '  pattern: đúng mẫu được yêu cầu (có thể giữ ký hiệu 〜).',
    '  meaningVi: ý nghĩa tiếng Việt ngắn gọn, chính xác.',
    '  connectionVi: cách kết hợp (vd "V-ない (bỏ ない) + ざるを得ない; する → せざるを得ない").',
    '  usageVi: sắc thái, văn nói/văn viết, giới hạn sử dụng, lưu ý dễ nhầm.',
    '  jlptLevel (N1-N5) và jlptLevelVerified: chỉ đặt true nếu thật sự chắc chắn.',
    '  examples: 2-3 câu tự nhiên (độ khó khoảng N2) mỗi câu gồm ja, vi, blank (đoạn phần mẫu câu xuất hiện NGUYÊN VĂN trong ja, đã chia, vd "ざるを得なかった"),',
    '    wrongBlanks (3-4 mẫu/đoạn tiếng Nhật SAI nhưng dễ nhầm để điền vào chỗ blank, cùng dạng với blank).',
    '  meaningWrongs: 3 ý nghĩa tiếng Việt sai nhưng dễ nhầm (không trùng nghĩa đúng).',
    '  connectionPractice: {base: từ gốc vd "食べる", correct: dạng kết hợp đúng vd "食べざるを得ない", wrongs: 3 dạng kết hợp sai bằng tiếng Nhật}.',
    '  usageWrongs: 3 câu tiếng Nhật dùng mẫu SAI (sai kết hợp hoặc sai ngữ cảnh/sắc thái), không trùng các câu ví dụ.',
    '  comparison: {other: một mẫu gần nghĩa dễ nhầm, correct: mô tả tiếng Việt đúng về sự khác nhau, wrongs: 3 mô tả sai}.',
    '  similarPatterns: danh sách các mẫu dễ nhầm.',
    'QUAN TRỌNG: mọi đáp án sai của blank/connection/usage phải là tiếng Nhật; không bịa; nếu không chắc đặt jlptLevelVerified=false.',
    'Nếu người dùng đã cung cấp gợi ý (ý nghĩa/cách dùng), hãy coi đó là nguồn đúng và bám theo.',
    `Danh sách mẫu (JSON): ${JSON.stringify(patterns)}`,
  ];
  if (repairNotes && Object.keys(repairNotes).length > 0) {
    lines.push(`Lần trước một số mục bị lỗi, hãy sửa đúng các lỗi này: ${JSON.stringify(repairNotes)}`);
  }
  return lines.join('\n');
}

export class AiError extends Error {
  /** @param {string} code @param {string} message @param {number} [status] */
  constructor(code, message, status = 502) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

/**
 * @param {string[]} words
 * @param {Record<string, string[]>} [repairNotes] lỗi của lần trước, dùng cho một lần sửa duy nhất
 */
export function buildPrompt(words, repairNotes) {
  const lines = [
    'Bạn là trợ lý tạo nội dung học từ vựng tiếng Nhật cho người Việt đang luyện thi JLPT N2.',
    'Với MỖI từ trong danh sách, trả về một mục JSON. Chỉ trả về JSON, không kèm giải thích.',
    'Định dạng: {"items":[{',
    '  "word": "<đúng từ được yêu cầu>",',
    '  "readingHiragana": "<chỉ hiragana>",',
    '  "vietnameseMeaning": "<CHỈ MỘT nghĩa chính, thông dụng nhất, có thể kèm 1-2 từ đồng nghĩa; TUYỆT ĐỐI không gộp nhiều nghĩa khác nhau vào đây>",',
    '  "kanjiNotes": [{"kanji":"<1 chữ>","hanViet":"<âm Hán Việt, IN HOA>","meaningVi":"<nghĩa của chữ>","verified":true|false}],',
    '  "jlptLevel": "N1|N2|N3|N4|N5", "jlptLevelVerified": true|false,',
    '  "exampleSentenceJa": "<câu tự nhiên, độ khó khoảng N2, chứa từ>",',
    '  "exampleSentenceVi": "<bản dịch tự nhiên>",',
    '  "exampleFormInSentence": "<đoạn văn bản xuất hiện NGUYÊN VĂN trong exampleSentenceJa là dạng của từ, vd câu có 述べた thì ghi 述べた; không cần dạng từ điển>",',
    '  "usageNoteVi": "<ghi chú sắc thái/kết hợp từ, ngắn gọn>",',
    '  "extraSenses": [ TỐI ĐA 1 nghĩa phụ, và CHỈ khi đó là nghĩa thực sự thông dụng (hay gặp trong đời sống, tin tức, đề JLPT N2), khác hẳn nghĩa chính. BỎ QUA mọi nghĩa hiếm, cổ, chuyên ngành hoặc ít dùng. Ví dụ 扱う: nghĩa chính "đối xử", nghĩa phụ "xử lý, giải quyết"; bỏ qua "buôn bán" vì ít dùng. Từ chỉ có một nghĩa thông dụng thì để mảng rỗng [].',
    '    Mỗi nghĩa phụ có câu ví dụ RIÊNG thể hiện đúng nghĩa đó:',
    '    {"vietnameseMeaning":"...","exampleSentenceJa":"...","exampleSentenceVi":"...","exampleFormInSentence":"...","usageNoteVi":"...",',
    '     "wrongMeanings":[3 nghĩa tiếng Việt sai nhưng dễ nhầm, KHÔNG trùng với bất kỳ nghĩa nào của từ],',
    '     "wrongFillOptions":[3 từ/dạng tiếng Nhật sai khi điền vào chỗ trống của câu ví dụ này],',
    '     "wrongUsageSentences":[3 câu tiếng Nhật dùng từ sai nghĩa/sai ngữ cảnh]} ],',
    '  "synonymJa": "<MỘT từ tiếng Nhật đồng nghĩa/gần nghĩa nhất với từ (nghĩa chính), thông dụng, khác từ gốc; nếu không có từ đồng nghĩa chắc chắn thì để chuỗi rỗng>",',
    '  "synonymReading": "<cách đọc hiragana của synonymJa; rỗng nếu synonymJa rỗng>", "synonymMeaningVi": "<nghĩa tiếng Việt ngắn gọn của synonymJa>",',
    '  "wrongSynonyms": [3 từ tiếng Nhật cùng loại từ (cùng dạng ngữ pháp) nhưng có nghĩa HOÀN TOÀN KHÁC từ gốc và synonymJa: không đồng nghĩa, không gần nghĩa, không trùng bất kỳ nghĩa nào của từ gốc, không phải biến thể/kính ngữ của nó. Chỉ chọn những từ mà người học chắc chắn không thể coi là đồng nghĩa; [] nếu synonymJa rỗng],',
    '  "questions": [ đúng 5 câu, mỗi loại một câu, type lần lượt là meaning, kanji, reading, fill, usage:',
    '    {"type":"...","questionText":"...","options":[{"id":"a","text":"..."},...4 đáp án, id duy nhất],',
    '     "correctOptionId":"a","explanationVi":"<giải thích ngắn bằng tiếng Việt>"} ],',
    '  "generationStatus": "generated"',
    '}]}',
    'NGUYÊN TẮC CHUNG: mỗi từ chỉ giữ 1–2 nghĩa thông dụng nhất (nghĩa chính + tối đa 1 nghĩa phụ). Không liệt kê nghĩa hiếm hay ít dùng.',
    'Quy tắc nhiều nghĩa: mỗi nghĩa phải là một mục RIÊNG với câu ví dụ RIÊNG thể hiện đúng nghĩa đó; không dùng cùng một câu cho hai nghĩa.',
    'Quy tắc: đáp án sai phải dễ nhầm nhưng chắc chắn sai; không bịa. Nếu không chắc về cấp độ JLPT hoặc Hán Việt,',
    'đặt jlptLevelVerified/verified = false. Không nói nội dung là của kỳ thi JLPT chính thức.',
    'QUAN TRỌNG: với câu "reading", "fill", "usage" mọi đáp án phải là tiếng Nhật (hiragana/câu tiếng Nhật), KHÔNG dùng tiếng Việt.',
    'QUAN TRỌNG: với câu "meaning" và mọi "wrongMeanings", đáp án phải là NGHĨA TIẾNG VIỆT ngắn gọn, TUYỆT ĐỐI không viết định nghĩa bằng tiếng Nhật.',
    'Với câu "usage": các đáp án là 4 câu tiếng Nhật; đáp án đúng là câu dùng từ tự nhiên, 3 câu còn lại dùng từ sai ngữ cảnh/sai kết hợp.',
    'QUAN TRỌNG (fill và wrongFillOptions): đáp án nhiễu phải viết CÙNG KIỂU CHỮ với đáp án đúng, theo chính tả chuẩn (từ có kanji thì viết kanji + okurigana, vd 頼り / 担いで / 逆らって / 睨んで), TUYỆT ĐỐI không viết toàn hiragana cho từ vốn có kanji, và không dùng cách đọc thay cho từ. Ngoại lệ: từ tượng thanh/tượng hình (じわじわと, こつこつ, はっきり) vốn viết bằng kana thì giữ kana; với phó từ có kanji như 着々と, ưu tiên các phó từ có kanji khác (徐々に, 次々と, 刻々と, 黙々と).',
    'Với câu "fill": questionText là câu có chỗ trống ＿＿＿ và các đáp án là dạng đúng ngữ pháp để điền.',
    'Với câu "kanji": chỉ hỏi âm Hán Việt của một chữ kanji trong từ; nếu từ không có kanji, vẫn phải có đủ 5 loại nhưng hỏi về chữ gần nhất.',
    `Danh sách từ (JSON): ${JSON.stringify(words)}`,
  ];
  if (repairNotes && Object.keys(repairNotes).length > 0) {
    lines.push(`Lần trước một số mục bị lỗi, hãy sửa đúng các lỗi này: ${JSON.stringify(repairNotes)}`);
  }
  return lines.join('\n');
}

/** Ánh xạ trạng thái HTTP của nhà cung cấp sang mã lỗi nội bộ (không lộ chi tiết thô). */
export function mapProviderStatus(status) {
  if (status === 429) return new AiError('rate_limit', 'Đã vượt giới hạn yêu cầu/quota của nhà cung cấp AI.', 429);
  if (status === 400 || status === 401 || status === 403) {
    return new AiError('auth_or_request', 'Nhà cung cấp AI từ chối yêu cầu (kiểm tra khóa API và tên model).', 502);
  }
  if (status === 404) return new AiError('model_not_found', 'Không tìm thấy model AI (kiểm tra GEMINI_MODEL).', 502);
  if (status === 503) return new AiError('overloaded', 'Model AI đang quá tải.', 503);
  return new AiError('provider_error', 'Nhà cung cấp AI đang gặp lỗi.', 502);
}

/**
 * @param {{words: string[], apiKey: string, model?: string, repairNotes?: Record<string,string[]>,
 *          fetchImpl?: typeof fetch, timeoutMs?: number}} p
 */
async function generateOnce(p) {
  const { words, apiKey, model = DEFAULT_MODEL, repairNotes, fetchImpl = fetch, timeoutMs = TIMEOUT_MS, kind = 'vocab' } = p;
  if (!apiKey) throw new AiError('no_key', 'Chưa cấu hình GEMINI_API_KEY trên máy chủ.', 503);
  if (words.length === 0 || words.length > MAX_BATCH) {
    throw new AiError('bad_request', `Mỗi lần chỉ gửi 1–${MAX_BATCH} từ.`, 400);
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  let res;
  try {
    res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: kind === 'grammar' ? buildGrammarPrompt(words, repairNotes) : buildPrompt(words, repairNotes) }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: kind === 'grammar' ? GRAMMAR_SCHEMA : RESPONSE_SCHEMA,
          temperature: 0.4,
          maxOutputTokens: 16384,
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    if (e && (e.name === 'TimeoutError' || e.name === 'AbortError')) {
      throw new AiError('timeout', 'Nhà cung cấp AI phản hồi quá lâu.', 504);
    }
    throw new AiError('network', 'Không kết nối được tới nhà cung cấp AI.', 502);
  }
  if (!res.ok) {
    const err = mapProviderStatus(res.status);
    err.providerStatus = res.status;
    throw err;
  }

  let items;
  try {
    const body = await res.json();
    const raw = body?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof raw !== 'string') throw new Error('empty');
    const parsed = JSON.parse(raw);
    items = Array.isArray(parsed) ? parsed : parsed?.items;
    if (!Array.isArray(items)) throw new Error('shape');
  } catch {
    throw new AiError('invalid_json', 'AI trả về dữ liệu không phải JSON hợp lệ.', 502);
  }
  return { provider: 'gemini', model, items };
}

/** Liệt kê tên model hỗ trợ generateContent với khóa hiện tại (không trả về khóa). */
export async function listModels({ apiKey, fetchImpl = fetch, timeoutMs = TIMEOUT_MS }) {
  if (!apiKey) throw new AiError('no_key', 'Chưa cấu hình GEMINI_API_KEY trên máy chủ.', 503);
  let res;
  try {
    res = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
      headers: { 'x-goog-api-key': apiKey },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new AiError('network', 'Không kết nối được tới nhà cung cấp AI.', 502);
  }
  if (!res.ok) {
    const err = mapProviderStatus(res.status);
    err.providerStatus = res.status;
    throw err;
  }
  const body = await res.json().catch(() => ({}));
  const models = Array.isArray(body.models) ? body.models : [];
  return models
    .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
    .map((m) => String(m.name ?? '').replace(/^models\//, ''))
    .filter(Boolean);
}

/**
 * Gọi Gemini; nếu phản hồi không phải JSON hợp lệ thì thử lại đúng MỘT lần (không lặp vô hạn).
 * Các lỗi khác (quota, timeout, khóa...) không được thử lại tự động.
 */
export async function generateBatch(p) {
  try {
    return await generateOnce(p);
  } catch (e) {
    if (e instanceof AiError && e.code === 'invalid_json') return generateOnce(p);
    throw e;
  }
}
