import { useRef, useState } from 'react';
import type { AppApi } from '../useAppData';
import type { AppData } from '../types';
import { exportBackup, mergeData, parseBackupText } from '../lib/backup';

export function BackupPage({ api }: { api: AppApi }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ name: string; data: AppData } | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const download = () => {
    const blob = new Blob([JSON.stringify(exportBackup(api.rawData), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `japanese-vocab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = async (file: File | undefined) => {
    setErrors([]);
    setResult(null);
    setPending(null);
    if (!file) return;
    const parsed = parseBackupText(await file.text());
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setPending({ name: file.name, data: parsed.data });
  };

  const merge = () => {
    if (!pending) return;
    const { data, report } = mergeData(api.rawData, pending.data);
    void api.replaceAll(data);
    setResult(
      `Đã gộp: thêm ${report.addedWords} từ, cập nhật ${report.updatedWords} từ, bỏ qua ${report.skippedDuplicates.length} từ trùng, ` +
        `thêm ${report.addedSessions} phiên và ${report.addedAttempts} lượt làm bài.`,
    );
    setPending(null);
  };

  const replace = () => {
    if (!pending) return;
    if (!window.confirm('Thay thế TOÀN BỘ dữ liệu hiện tại bằng file đã chọn? Dữ liệu hiện có sẽ bị xóa. Hãy xuất bản sao lưu trước nếu cần.')) return;
    void api.replaceAll(pending.data);
    setResult(`Đã thay thế dữ liệu: ${pending.data.words.length} từ, ${pending.data.attempts.length} lượt làm bài.`);
    setPending(null);
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Xuất dữ liệu</h2>
        <p className="muted">Tải về một file JSON gồm từ vựng, lịch sử luyện tập và lịch ôn tập. Dữ liệu chỉ nằm trên máy của bạn.</p>
        <button className="primary" onClick={download}>Tải file sao lưu (.json)</button>
      </section>
      <section className="card">
        <h2>Nhập dữ liệu</h2>
        <input ref={fileRef} type="file" accept=".json,application/json" onChange={(e) => void onFile(e.target.files?.[0])} />
        {errors.length > 0 && (
          <div role="alert" className="error">
            <p>Không thể nhập file này:</p>
            <ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
          </div>
        )}
        {pending && (
          <div className="notice">
            <p>
              File <strong>{pending.name}</strong>: {pending.data.words.length} từ, {pending.data.sessions.length} phiên, {pending.data.attempts.length} lượt làm bài.
              Chọn cách nhập:
            </p>
            <div className="row">
              <button className="primary" onClick={merge}>Gộp vào dữ liệu hiện tại</button>
              <button className="danger" onClick={replace}>Thay thế toàn bộ…</button>
              <button onClick={() => { setPending(null); if (fileRef.current) fileRef.current.value = ''; }}>Hủy</button>
            </div>
            <p className="muted small">Gộp: giữ dữ liệu hiện có, chỉ thêm từ mới; từ trùng chữ viết không bị ghi đè.</p>
          </div>
        )}
        {result && <p role="status" className="notice">{result}</p>}
      </section>
    </div>
  );
}
