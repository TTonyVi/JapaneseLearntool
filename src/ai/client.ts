import type { Word } from '../types';
import { applyAiContent, validateAiItem, type AiContent } from '../lib/aiContent';
import { normalizeText } from '../lib/words';
import { applyAiGrammar, normalizePattern, validateAiGrammar } from '../lib/aiGrammar';

export const CLIENT_BATCH = 5;

export interface AiStatus {
  configured: boolean;
  provider: string;
  model: string;
}

export interface AiFailure {
  wordId: string;
  wordText: string;
  errors: string[];
}

export interface AiOutcome {
  drafts: Word[];
  failures: AiFailure[];
  /** Có lỗi mức yêu cầu (quota, timeout, ...) làm dừng các lô còn lại. */
  fatal?: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  no_key: 'Chưa cấu hình GEMINI_API_KEY. Hãy tạo file .env (xem README) rồi khởi động lại máy chủ API.',
  rate_limit: 'Đã vượt giới hạn yêu cầu hoặc quota của Gemini. Hãy đợi một lúc rồi bấm thử lại.',
  timeout: 'Gemini phản hồi quá lâu. Bạn có thể bấm thử lại hoặc nhập nội dung thủ công.',
  network: 'Không kết nối được tới Gemini. Kiểm tra mạng rồi bấm thử lại.',
  invalid_json: 'Gemini trả về dữ liệu không hợp lệ. Bạn có thể bấm thử lại hoặc nhập thủ công.',
  auth_or_request: 'Gemini từ chối yêu cầu. Kiểm tra khóa API và tên model trong .env.',
  model_not_found: 'Không tìm thấy model Gemini. Đổi GEMINI_MODEL trong .env sang model có trong tài khoản của bạn rồi chạy lại npm run api.',
  overloaded: 'Model Gemini đang quá tải. Hãy đợi một lúc rồi bấm thử lại.',
  provider_error: 'Gemini đang gặp lỗi. Hãy thử lại sau hoặc nhập thủ công.',
  bad_request: 'Yêu cầu không hợp lệ.',
};

export class AiRequestError extends Error {
  code: string;
  constructor(code: string) {
    super(ERROR_MESSAGES[code] ?? 'AI hiện không khả dụng. Bạn vẫn có thể nhập nội dung thủ công.');
    this.code = code;
  }
}

export async function fetchAiStatus(fetchImpl: typeof fetch = fetch): Promise<AiStatus | null> {
  try {
    const res = await fetchImpl('/api/status');
    if (!res.ok) return null;
    return (await res.json()) as AiStatus;
  } catch {
    return null;
  }
}

interface RawResponse {
  provider: string;
  model: string;
  items: unknown[];
}

export type DraftKind = 'vocab' | 'grammar';

async function request(
  words: string[],
  repairNotes: Record<string, string[]> | undefined,
  fetchImpl: typeof fetch,
  kind: DraftKind,
): Promise<RawResponse> {
  let res: Response;
  try {
    res = await fetchImpl('/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ words, repairNotes, kind }),
    });
  } catch {
    throw new AiRequestError('server_down');
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { code?: string };
    throw new AiRequestError(body.code ?? 'provider_error');
  }
  return (await res.json()) as RawResponse;
}

type Validation<C> = { ok: true; content: C } | { ok: false; errors: string[] };

interface DraftSpec<C> {
  kind: DraftKind;
  /** Tên trường chứa từ/mẫu trong mục AI trả về. */
  field: 'word' | 'pattern';
  normalize: (s: string) => string;
  validate: (item: unknown, text: string) => Validation<C>;
  apply: (w: Word, content: C, meta: { provider: string; model: string }) => Word;
}

/** Tìm mục trả về tương ứng với từ yêu cầu (không phụ thuộc thứ tự). */
function findItem(items: unknown[], text: string, spec: { field: string; normalize: (s: string) => string }): unknown {
  const key = spec.normalize(text);
  return items.find(
    (i) =>
      typeof i === 'object' &&
      i !== null &&
      spec.normalize(String((i as Record<string, unknown>)[spec.field] ?? '')) === key,
  );
}

/**
 * Tạo nội dung theo lô nhỏ. Mỗi lô được sửa tối đa một lần nếu có mục không hợp lệ.
 * Không lưu gì: kết quả là bản nháp để người dùng xem/sửa trước khi lưu.
 */
async function runDrafts<C>(words: Word[], spec: DraftSpec<C>, fetchImpl: typeof fetch): Promise<AiOutcome> {
  const outcome: AiOutcome = { drafts: [], failures: [] };
  for (let i = 0; i < words.length; i += CLIENT_BATCH) {
    const batch = words.slice(i, i + CLIENT_BATCH);
    try {
      const first = await request(batch.map((w) => w.text), undefined, fetchImpl, spec.kind);
      const results = new Map<string, { content?: C; errors: string[] }>();
      const check = (res: RawResponse, subset: Word[]) => {
        for (const w of subset) {
          const item = findItem(res.items, w.text, spec);
          const v: Validation<C> =
            item === undefined ? { ok: false, errors: ['AI không trả về mục cho mục này.'] } : spec.validate(item, w.text);
          results.set(w.id, v.ok ? { content: v.content, errors: [] } : { errors: v.errors });
        }
      };
      check(first, batch);

      const bad = batch.filter((w) => !results.get(w.id)?.content);
      let meta = first;
      if (bad.length > 0) {
        // Một lần sửa có giới hạn, không lặp vô hạn.
        const notes = Object.fromEntries(bad.map((w) => [w.text, results.get(w.id)!.errors]));
        try {
          const repaired = await request(bad.map((w) => w.text), notes, fetchImpl, spec.kind);
          meta = repaired;
          check(repaired, bad);
        } catch {
          // giữ nguyên lỗi lần đầu
        }
      }

      for (const w of batch) {
        const r = results.get(w.id)!;
        if (r.content) outcome.drafts.push(spec.apply(w, r.content, { provider: meta.provider, model: meta.model }));
        else outcome.failures.push({ wordId: w.id, wordText: w.text, errors: r.errors });
      }
    } catch (e) {
      outcome.fatal = e instanceof AiRequestError ? e.message : 'AI hiện không khả dụng. Bạn vẫn có thể nhập nội dung thủ công.';
      for (const w of words.slice(i)) {
        outcome.failures.push({ wordId: w.id, wordText: w.text, errors: [outcome.fatal] });
      }
      break;
    }
  }
  return outcome;
}

export function generateDrafts(words: Word[], fetchImpl: typeof fetch = fetch): Promise<AiOutcome> {
  return runDrafts<AiContent>(
    words,
    {
      kind: 'vocab',
      field: 'word',
      normalize: normalizeText,
      validate: (item, text) => validateAiItem(item, text),
      apply: (w, c, meta) => applyAiContent(w, c, meta),
    },
    fetchImpl,
  );
}

/** Tạo nội dung ngữ pháp (ý nghĩa, kết hợp, ví dụ, đáp án nhiễu) cho các mẫu câu. */
export function generateGrammarDrafts(points: Word[], fetchImpl: typeof fetch = fetch): Promise<AiOutcome> {
  return runDrafts(
    points,
    {
      kind: 'grammar',
      field: 'pattern',
      normalize: normalizePattern,
      validate: (item, text) => validateAiGrammar(item, text),
      apply: (w, c, meta) => applyAiGrammar(w, c, meta),
    },
    fetchImpl,
  );
}
