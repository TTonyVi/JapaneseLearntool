import { useEffect, useMemo, useRef, useState } from 'react';
import type { AppApi } from '../useAppData';
import type { Word } from '../types';
import { classifyInput, matchesSearch, normalizeText } from '../lib/words';
import { createGrammarPoint, hasGrammarContent } from '../lib/grammar';
import { wordStatus } from '../lib/srs';
import { groupByDay } from '../lib/groupByDay';
import { fetchAiStatus, generateGrammarDrafts, type AiFailure, type AiStatus } from '../ai/client';
import { GrammarEditor } from './GrammarEditor';
import { STATUS_LABEL } from './WordsPage';
import { planSeedImport } from '../lib/n2Import';

interface Props {
  api: AppApi;
  /** Mở sẵn trình chỉnh sửa của mẫu này. */
  initialEditId?: string | null;
  /** Tự tạo lại bằng AI cho các mẫu này khi mở tab (từ câu hỏi bị bỏ qua). */
  autoFixIds?: string[];
}

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('vi-VN') : '—');

/** Mẫu ngữ pháp được nhập một mẫu mỗi dòng (hoặc cách nhau bởi xuống dòng / dấu chấm phẩy). */
const parsePatterns = (s: string): string[] =>
  s
    .split(/[\n\r;；]+/)
    .map(normalizeText)
    .filter(Boolean);

export function GrammarPage({ api, initialEditId = null, autoFixIds = [] }: Props) {
  const view = api.grammar;
  const points = view.words;
  const now = new Date();

  const [input, setInput] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(initialEditId);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [drafts, setDrafts] = useState<Word[]>([]);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [failures, setFailures] = useState<AiFailure[]>([]);
  const [fatal, setFatal] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchAiStatus().then((s) => alive && setAiStatus(s));
    return () => {
      alive = false;
    };
  }, []);
  const aiReady = !!aiStatus?.configured;

  const add = () => {
    const items = parsePatterns(input);
    if (items.length === 0) {
      setMessage('Bạn chưa nhập mẫu ngữ pháp nào.');
      return;
    }
    const { fresh, duplicatesInInput, existing } = classifyInput(items, points);
    if (fresh.length > 0) void api.upsertWords(fresh.map((t) => createGrammarPoint(t)));
    const parts = [`Đã thêm ${fresh.length} mẫu mới.`];
    if (duplicatesInInput.length) parts.push(`Bỏ qua ${duplicatesInInput.length} mẫu lặp.`);
    if (existing.length) parts.push(`${existing.length} mẫu đã có (không bị ghi đè).`);
    if (fresh.length) parts.push('Dùng AI để điền nội dung hoặc bấm "Sửa" để nhập tay.');
    setMessage(parts.join(' '));
    setInput('');
  };

  const importN2 = async () => {
    const { N2_GRAMMAR } = await import('../data/n2Grammar');
    const { fresh, skipped, tagged } = planSeedImport(N2_GRAMMAR, points);
    if (fresh.length === 0) {
      if (tagged.length > 0) {
        await api.upsertWords(tagged);
        setMessage('Đã ghi thông tin bài cho ' + tagged.length + ' mẫu đã có (nội dung giữ nguyên).');
      } else {
        setMessage('Bộ ngữ pháp N2 đã có đủ trong danh sách, không có gì để nạp thêm.');
      }
      return;
    }
    const keep = skipped > 0 ? ` ${skipped} mẫu bạn đã có sẽ được giữ nguyên.` : '';
    if (!window.confirm(`Nạp ${fresh.length} mẫu ngữ pháp N2 (đã có sẵn ví dụ và đáp án)?${keep}`)) return;
    await api.upsertWords([...fresh, ...tagged]);
    setMessage(`Đã nạp ${fresh.length} mẫu ngữ pháp N2.${skipped ? ` Bỏ qua ${skipped} mẫu đã có.` : ''}`);
  };

  const run = async (targets: Word[], confirmText?: string) => {
    if (targets.length === 0 || busy) return;
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setFailures([]);
    setFatal(null);
    const out = await generateGrammarDrafts(targets);
    setDrafts((cur) => [...cur.filter((d) => !out.drafts.some((n) => n.id === d.id)), ...out.drafts]);
    setFailures(out.failures);
    setFatal(out.fatal ?? null);
    setBusy(false);
  };

  const regenerate = (list: Word[]) => {
    const requests = Math.ceil(list.length / 5);
    void run(
      list,
      `Tạo lại nội dung của ${list.length} mẫu bằng AI (${requests} yêu cầu tới Gemini)? Bạn sẽ xem bản nháp trước; nội dung hiện có chỉ bị thay khi bạn lưu. Lịch sử và thống kê ôn tập được giữ nguyên.`,
    );
  };

  const autoFixed = useRef(false);
  useEffect(() => {
    if (autoFixed.current || !aiReady || autoFixIds.length === 0) return;
    autoFixed.current = true;
    void run(points.filter((p) => autoFixIds.includes(p.id)));
    // chỉ chạy một lần khi AI sẵn sàng
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiReady]);

  const pendingContent = points.filter((p) => !hasGrammarContent(p) && !drafts.some((d) => d.id === p.id));
  const dropDraft = (id: string) => setDrafts((ds) => ds.filter((d) => d.id !== id));

  const filtered = useMemo(() => points.filter((p) => matchesSearch(p, query)), [points, query]);
  const editing = drafts.find((d) => d.id === editingId) ?? points.find((p) => p.id === editingId);

  return (
    <div className="stack">
      <section className="card">
        <h2>Thêm mẫu ngữ pháp</h2>
        <p className="muted">Mỗi dòng một mẫu câu, ví dụ <span className="jp">〜ざるを得ない</span>. Sau đó dùng AI để điền ý nghĩa, cách kết hợp, ví dụ và đáp án nhiễu, hoặc nhập tay.</p>
        <textarea
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={'〜ざるを得ない\n〜に違いない'}
          lang="ja"
          aria-label="Danh sách mẫu ngữ pháp"
        />
        <div className="row">
          <button className="primary" onClick={add}>Thêm mẫu</button>
        </div>
        <div className="row">
          <button onClick={() => void importN2()}>Nạp bộ ngữ pháp N2 có sẵn (123 mẫu)</button>
          <span className="muted small">
            Từ docs/N2_nguphap_anki.txt, đã bổ sung ví dụ và đáp án nhiễu. Hãy đối chiếu lại với giáo trình của bạn.
          </span>
        </div>
        {message && <p role="status" className="notice">{message}</p>}
      </section>

      <section className="card">
        <h2>Nội dung do AI (Gemini)</h2>
        <p className="muted small">
          Tùy chọn. Ngữ pháp dễ sai tinh vi hơn từ vựng, hãy đọc kỹ bản nháp và đối chiếu sách/từ điển trước khi lưu. Chỉ gửi mẫu câu tới
          Gemini khi bạn bấm nút.
        </p>
        {aiStatus === null && <p className="notice">Chưa kết nối được máy chủ AI. Chạy lại ứng dụng bằng shortcut hoặc <code>npm run api</code>.</p>}
        {aiStatus && !aiStatus.configured && <p className="notice">Máy chủ AI đang chạy nhưng chưa có GEMINI_API_KEY trong .env.</p>}
        {aiReady && (
          <div className="row">
            <button className="primary" disabled={busy || pendingContent.length === 0} onClick={() => void run(pendingContent)}>
              {busy ? 'Đang tạo…' : `Tạo nội dung cho ${pendingContent.length} mẫu chưa có nội dung`}
            </button>
            <span className="muted small">Model: {aiStatus?.model}</span>
          </div>
        )}
        {fatal && <p role="alert" className="error">{fatal}</p>}
        {failures.length > 0 && !fatal && (
          <div role="alert">
            <p className="error">Các mẫu sau chưa tạo được:</p>
            <ul className="plain small">
              {failures.map((f) => (
                <li key={f.wordId}><span className="jp">{f.wordText}</span>: {f.errors.slice(0, 3).join(' ')}</li>
              ))}
            </ul>
          </div>
        )}
        {drafts.length > 0 && (
          <>
            <h3>Bản nháp cần xem lại ({drafts.length})</h3>
            <div className="row">
              <button
                className="primary"
                onClick={() => {
                  void api.upsertWords(drafts);
                  setDrafts([]);
                }}
              >
                Lưu tất cả {drafts.length} bản nháp
              </button>
            </div>
            <ul className="plain">
              {drafts.map((d) => (
                <li key={d.id} className="review-item">
                  <div><span className="jp big">{d.text}</span> — {d.meaning}</div>
                  <div className="muted small jp">{d.grammar?.connection}</div>
                  <div className="muted small jp">{d.grammar?.examples[0]?.ja}</div>
                  <div className="muted small">
                    {d.generationStatus === 'needs_review' ? 'Cần xem lại: cấp độ JLPT chưa xác minh.' : 'Do AI tạo, hãy kiểm tra trước khi lưu.'}
                  </div>
                  <div className="row">
                    <button className="primary" onClick={() => { void api.upsertWords([d]); dropDraft(d.id); }}>Lưu nguyên bản</button>
                    <button onClick={() => setEditingId(d.id)}>Xem & sửa</button>
                    <button onClick={() => dropDraft(d.id)}>Bỏ</button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {editing && (
        <GrammarEditor
          key={editing.id}
          point={editing}
          points={points}
          history={view.attempts.filter((a) => a.wordId === editing.id).sort((a, b) => b.at.localeCompare(a.at))}
          onSave={(w) => {
            void api.upsertWords([w]);
            dropDraft(w.id);
            setEditingId(null);
          }}
          onCancel={() => setEditingId(null)}
        />
      )}

      <section className="card">
        <h2>Danh sách mẫu ngữ pháp ({filtered.length}/{points.length})</h2>
        <div className="row">
          <input type="search" placeholder="Tìm theo mẫu câu, ý nghĩa…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Tìm kiếm" />
        </div>
        {points.length === 0 && <p className="empty">Chưa có mẫu ngữ pháp nào. Hãy thêm ở trên.</p>}
        {points.length > 0 && (
          <div className="row">
            <button onClick={() => setSelected(new Set(filtered.map((p) => p.id)))}>Chọn tất cả</button>
            <button onClick={() => setSelected(new Set())} disabled={selected.size === 0}>Bỏ chọn</button>
            <button
              disabled={!aiReady || selected.size === 0 || busy}
              onClick={() => regenerate(points.filter((p) => selected.has(p.id)))}
            >
              Tạo lại bằng AI cho {selected.size} mẫu đã chọn
            </button>
          </div>
        )}
        {groupByDay(filtered).map((group) => (
          <div key={group.day} className="day-group">
            <h3 className="day-head">
              {group.label} <span className="muted small">· {group.items.length} mẫu</span>
            </h3>
            <ul className="word-list">
              {group.items.map((p) => {
                const st = wordStatus(p.srs, now);
                return (
                  <li key={p.id} className="word-row">
                    <input
                      type="checkbox"
                      className="pick"
                      checked={selected.has(p.id)}
                      aria-label={`Chọn ${p.text}`}
                      onChange={(e) => {
                        const n = new Set(selected);
                        if (e.target.checked) n.add(p.id);
                        else n.delete(p.id);
                        setSelected(n);
                      }}
                    />
                    <button
                      className={`star ${p.favorite ? 'on' : ''}`}
                      aria-pressed={p.favorite}
                      aria-label={p.favorite ? 'Bỏ yêu thích' : 'Đánh dấu yêu thích'}
                      onClick={() => void api.upsertWords([{ ...p, favorite: !p.favorite }])}
                    >
                      ★
                    </button>
                    <div className="word-main">
                      <span className="jp big">{p.text}</span>
                      <div>{p.meaning || <span className="muted">(chưa có nội dung)</span>}</div>
                      <div className="muted small">
                        Đúng {p.srs.correctCount} · Sai {p.srs.incorrectCount} · Ôn lần sau: {fmtDate(p.srs.nextReview)}
                      </div>
                    </div>
                    <span className={`badge ${st}`}>{STATUS_LABEL[st]}</span>
                    <button onClick={() => setEditingId(p.id)}>Sửa</button>
                    <button disabled={!aiReady || busy} onClick={() => regenerate([p])}>Tạo lại bằng AI</button>
                    <button
                      className="danger"
                      onClick={() => {
                        if (window.confirm(`Xóa mẫu 「${p.text}」? Thao tác này không thể hoàn tác.`)) {
                          void api.removeWord(p.id);
                          if (editingId === p.id) setEditingId(null);
                        }
                      }}
                    >
                      Xóa
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
