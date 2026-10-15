import { useEffect, useState } from 'react';
import type { Word } from '../types';
import { fetchAiStatus, generateDrafts, type AiFailure, type AiStatus } from '../ai/client';
import { hasContent } from '../lib/aiContent';

interface Props {
  words: Word[];
  drafts: Word[];
  /** Các từ cần tạo lại do người dùng chọn (nội dung hiện có chỉ bị thay khi người dùng lưu bản nháp). */
  regenerate: Word[] | null;
  onDrafts: (drafts: Word[]) => void;
  onEditDraft: (draft: Word) => void;
  onSaveDraft: (draft: Word) => void;
  onSaveAll: (drafts: Word[]) => void;
  onDiscardDraft: (id: string) => void;
  onRegenerateDone: () => void;
}

export function AiPanel(p: Props) {
  const [status, setStatus] = useState<AiStatus | null | 'loading'>('loading');
  const [busy, setBusy] = useState(false);
  const [failures, setFailures] = useState<AiFailure[]>([]);
  const [fatal, setFatal] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchAiStatus().then((s) => alive && setStatus(s));
    return () => {
      alive = false;
    };
  }, []);

  const pending = p.words.filter((w) => !hasContent(w) && !p.drafts.some((d) => d.id === w.id));

  const run = async (targets: Word[]) => {
    setBusy(true);
    setFailures([]);
    setFatal(null);
    const out = await generateDrafts(targets);
    p.onDrafts(out.drafts);
    setFailures(out.failures);
    setFatal(out.fatal ?? null);
    setBusy(false);
  };

  useEffect(() => {
    if (p.regenerate) {
      const list = p.regenerate;
      p.onRegenerateDone();
      const requests = Math.ceil(list.length / 5);
      const what = list.length === 1 ? `「${list[0].text}」` : `${list.length} từ đã chọn`;
      const ok = window.confirm(
        `Tạo lại nội dung của ${what} bằng AI (${requests} yêu cầu tới Gemini)? ` +
          'Bạn sẽ xem bản nháp trước; nội dung hiện có chỉ bị thay khi bạn lưu. Lịch sử và thống kê ôn tập được giữ nguyên.',
      );
      if (ok) void run(list);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.regenerate]);

  const available = status !== 'loading' && status !== null && status.configured;

  return (
    <section className="card">
      <h2>Nội dung do AI (Gemini)</h2>
      <p className="muted small">
        Tùy chọn. Nội dung được tạo một lần, lưu lại để dùng offline và không gọi AI khi làm bài. Dữ liệu từ vựng chỉ được gửi tới Gemini
        khi bạn bấm nút bên dưới.
      </p>
      {status === 'loading' && <p className="muted">Đang kiểm tra máy chủ AI…</p>}
      {status === null && (
        <p className="notice">
          Chưa kết nối được máy chủ API cục bộ. Chạy <code>npm run api</code> (xem README). Bạn vẫn dùng đầy đủ app và nhập nội dung thủ công.
        </p>
      )}
      {status !== 'loading' && status !== null && !status.configured && (
        <p className="notice">Máy chủ API đang chạy nhưng chưa có GEMINI_API_KEY trong file .env. Xem README để cấu hình.</p>
      )}
      {available && (
        <div className="row">
          <button className="primary" disabled={busy || pending.length === 0} onClick={() => void run(pending)}>
            {busy ? 'Đang tạo…' : `Tạo nội dung cho ${pending.length} từ chưa có nội dung`}
          </button>
          <span className="muted small">Model: {(status as AiStatus).model}</span>
        </div>
      )}
      {fatal && <p role="alert" className="error">{fatal}</p>}
      {failures.length > 0 && (
        <div role="alert">
          <p className="error">Các từ sau chưa tạo được, cần bấm tạo lại hoặc nhập thủ công:</p>
          <ul className="plain small">
            {failures.map((f) => (
              <li key={f.wordId}>
                <span className="jp">{f.wordText}</span>: {f.errors.slice(0, 3).join(' ')}
              </li>
            ))}
          </ul>
        </div>
      )}
      {p.drafts.length > 0 && (
        <>
          <h3>Bản nháp cần xem lại ({p.drafts.length})</h3>
          <div className="row">
            <button className="primary" onClick={() => p.onSaveAll(p.drafts)}>Lưu tất cả {p.drafts.length} bản nháp</button>
            <span className="muted small">Nên xem lại các mục "cần xem lại" trước khi lưu hàng loạt.</span>
          </div>
          <ul className="plain">
            {p.drafts.map((d) => (
              <li key={d.id} className="review-item">
                <div>
                  <span className="jp big">{d.text}</span> <span className="jp muted">{d.reading}</span> — {d.meaning}
                </div>
                <div className="muted small">
                  {d.generationStatus === 'needs_review'
                    ? 'Cần xem lại: cấp độ JLPT hoặc Hán Việt chưa được xác minh.'
                    : 'Do AI tạo, hãy kiểm tra trước khi lưu.'}
                </div>
                <div className="row">
                  <button className="primary" onClick={() => p.onSaveDraft(d)}>Lưu nguyên bản</button>
                  <button onClick={() => p.onEditDraft(d)}>Xem & sửa</button>
                  <button onClick={() => p.onDiscardDraft(d.id)}>Bỏ</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
