// Máy chủ API cục bộ: nơi DUY NHẤT gọi Gemini. Chạy: npm run api
// Khóa đọc từ biến môi trường GEMINI_API_KEY (file .env, đã nằm trong .gitignore).
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { checkItems, loadDictionary } from './jmdict.mjs';
import { AiError, DEFAULT_MODEL, MAX_BATCH, generateBatch, listModels } from './gemini.mjs';

const HOST = '127.0.0.1';
const PORT = Number(process.env.API_PORT) || 8787;
const MAX_BODY = 20_000;

// Từ điển JMdict offline (tùy chọn): có thì dùng để loại đáp án nhiễu đồng nghĩa; chưa dựng thì bỏ qua.
const DICT_FILE = fileURLToPath(new URL('../data/jmdict-index.json', import.meta.url));
const dict = loadDictionary(DICT_FILE);

const model = () => process.env.GEMINI_MODEL || DEFAULT_MODEL;

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new AiError('bad_request', 'Yêu cầu quá lớn.', 413));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseRequest(text) {
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new AiError('bad_request', 'Yêu cầu không phải JSON.', 400);
  }
  const words = body?.words;
  if (!Array.isArray(words) || words.length < 1 || words.length > MAX_BATCH) {
    throw new AiError('bad_request', `Cần 1–${MAX_BATCH} từ mỗi lần.`, 400);
  }
  const kind = body.kind === 'grammar' ? 'grammar' : 'vocab';
  if (!words.every((w) => typeof w === 'string' && w.trim().length > 0 && w.length <= (kind === 'grammar' ? 80 : 40))) {
    throw new AiError('bad_request', 'Mỗi mục phải là chuỗi không rỗng, độ dài vừa phải.', 400);
  }
  let repairNotes;
  if (body.repairNotes && typeof body.repairNotes === 'object') {
    repairNotes = {};
    for (const [k, v] of Object.entries(body.repairNotes).slice(0, MAX_BATCH)) {
      if (Array.isArray(v)) repairNotes[String(k).slice(0, 40)] = v.slice(0, 10).map((s) => String(s).slice(0, 200));
    }
  }
  return { words: words.map((w) => w.trim()), repairNotes, kind };
}

const server = http.createServer(async (req, res) => {
  // Chặn DNS rebinding: chỉ nhận Host là localhost.
  const host = (req.headers.host || '').split(':')[0];
  if (host !== 'localhost' && host !== '127.0.0.1') return send(res, 403, { code: 'forbidden' });

  try {
    if (req.method === 'GET' && req.url === '/api/status') {
      return send(res, 200, { configured: Boolean(process.env.GEMINI_API_KEY), provider: 'gemini', model: model(), jmdict: Boolean(dict) });
    }
    if (req.method === 'GET' && req.url === '/api/models') {
      const models = await listModels({ apiKey: process.env.GEMINI_API_KEY ?? '' });
      return send(res, 200, { current: model(), models });
    }
    if (req.method === 'POST' && req.url === '/api/generate') {
      const { words, repairNotes, kind } = parseRequest(await readBody(req));
      const out = await generateBatch({ words, repairNotes, kind, apiKey: process.env.GEMINI_API_KEY ?? '', model: model() });
      return send(res, 200, dict && kind === 'vocab' ? { ...out, items: checkItems(dict, out.items) } : out);
    }
    return send(res, 404, { code: 'not_found' });
  } catch (e) {
    if (e instanceof AiError) {
      // Chỉ ghi mã lỗi và trạng thái HTTP, không ghi khóa hay nội dung phản hồi.
      console.error(`Lỗi AI: code=${e.code}${e.providerStatus ? ` httpStatus=${e.providerStatus}` : ''} model=${model()}`);
      return send(res, e.status, { code: e.code, message: e.message });
    }
    console.error('Lỗi không mong đợi:', e instanceof Error ? e.name : 'unknown');
    return send(res, 500, { code: 'internal', message: 'Lỗi máy chủ cục bộ.' });
  }
});

// Lỗi bất ngờ ngoài luồng xử lý yêu cầu: ghi lại (không ghi nội dung nhạy cảm) và tiếp tục phục vụ.
process.on('uncaughtException', (e) => console.error('Lỗi chưa bắt:', e instanceof Error ? e.name : 'unknown'));
process.on('unhandledRejection', (e) => console.error('Promise bị từ chối:', e instanceof Error ? e.name : 'unknown'));

server.listen(PORT, HOST, () => {
  const configured = Boolean(process.env.GEMINI_API_KEY);
  console.log(`API cục bộ: http://${HOST}:${PORT} · model: ${model()} · khóa API: ${configured ? 'đã cấu hình' : 'CHƯA cấu hình'} · JMdict: ${dict ? 'bật' : 'chưa dựng (npm run build:jmdict)'}`);
});
