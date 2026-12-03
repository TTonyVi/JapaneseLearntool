import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppData, Session, Word } from './types';
import { isGrammarType } from './types';
import { createIdbRepo, type Repo } from './storage/idb';
import { countAnswer } from './lib/srs';
import { scheduleReview } from './lib/fsrs';
import { migrateToFsrs } from './storage/migrate';
import { advance, answerCurrent, rateAnswer, wordGrade } from './lib/session';
import { exportBackup, validateBackup } from './lib/backup';

const EMPTY: AppData = { words: [], sessions: [], attempts: [] };

/** Gửi bản sao lưu ra server cục bộ (lưu thành file trên máy). */
function sendBackupToServer(data: AppData) {
  const json = JSON.stringify(exportBackup(data));
  // sendBeacon đáng tin hơn fetch khi tab đang đóng; fallback sang fetch nếu dữ liệu quá lớn.
  const sent = navigator.sendBeacon?.('/api/backup', new Blob([json], { type: 'application/json' }));
  if (!sent) void fetch('/api/backup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: json, keepalive: true }).catch(() => {});
}

/** Lấy bản sao lưu tự động từ server (nếu có). */
async function fetchAutoBackup(): Promise<AppData | null> {
  try {
    const res = await fetch('/api/backup');
    if (!res.ok) return null;
    const json = await res.json();
    const parsed = validateBackup(json);
    return parsed.ok ? parsed.data : null;
  } catch { return null; }
}

export function useAppData() {
  const repoRef = useRef<Repo | null>(null);
  const [raw, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Thông báo sau khi chuyển dữ liệu cũ sang FSRS (kèm bản sao lưu đã lưu trong trình duyệt). */
  const [migration, setMigration] = useState<{ count: number; backupJson: string } | null>(null);
  /** Số từ đã khôi phục từ bản sao lưu tự động (hiện thông báo cho người dùng). */
  const [restored, setRestored] = useState<number>(0);
  const dataRef = useRef<AppData>(EMPTY);
  dataRef.current = raw;

  // Tự động sao lưu ra file khi đóng tab / trình duyệt.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden' && dataRef.current.words.length > 0) {
        sendBackupToServer(dataRef.current);
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  // Hai "góc nhìn" trên cùng một kho dữ liệu: từ vựng và ngữ pháp được tách riêng.
  const isGrammarSession = (s: Session) => s.questions.some((q) => isGrammarType(q.type));
  const data = useMemo<AppData>(
    () => ({
      words: raw.words.filter((w) => w.kind !== 'grammar'),
      sessions: raw.sessions.filter((s) => !isGrammarSession(s)),
      attempts: raw.attempts.filter((a) => !isGrammarType(a.type)),
    }),
    [raw],
  );
  const grammar = useMemo<AppData>(
    () => ({
      words: raw.words.filter((w) => w.kind === 'grammar'),
      sessions: raw.sessions.filter(isGrammarSession),
      attempts: raw.attempts.filter((a) => isGrammarType(a.type)),
    }),
    [raw],
  );

  useEffect(() => {
    createIdbRepo()
      .then(async (repo) => {
        repoRef.current = repo;
        const loaded = await repo.loadAll();
        // IndexedDB trống → thử khôi phục từ bản sao lưu tự động trên server.
        if (loaded.words.length === 0) {
          const backup = await fetchAutoBackup();
          if (backup && backup.words.length > 0) {
            await repo.replaceAll(backup);
            setData(backup);
            setRestored(backup.words.length);
            setReady(true);
            return;
          }
        }
        // Chuyển lịch Leitner cũ sang FSRS (sao lưu trước, không xóa gì).
        const m = await migrateToFsrs(repo, loaded);
        if (m.count > 0 && m.backupJson) setMigration({ count: m.count, backupJson: m.backupJson });
        setData({ ...loaded, words: m.words });
        setReady(true);
      })
      .catch((e: unknown) => {
        setError(`Không mở được kho dữ liệu cục bộ (IndexedDB): ${e instanceof Error ? e.message : String(e)}`);
        setReady(true);
      });
  }, []);

  /** Chạy thao tác ghi; nếu lỗi thì báo cho người dùng thay vì nuốt lỗi. */
  const persist = useCallback(async (fn: (repo: Repo) => Promise<void>) => {
    if (!repoRef.current) {
      setError('Kho dữ liệu chưa sẵn sàng, thay đổi chưa được lưu.');
      return;
    }
    try {
      await fn(repoRef.current);
    } catch (e) {
      setError(`Lưu dữ liệu thất bại: ${e instanceof Error ? e.message : String(e)}`);
    }
  }, []);

  const upsertWords = useCallback(
    (words: Word[]) => {
      setData((d) => {
        const map = new Map(d.words.map((w) => [w.id, w]));
        words.forEach((w) => map.set(w.id, w));
        return { ...d, words: [...map.values()] };
      });
      return persist((r) => r.putWords(words));
    },
    [persist],
  );

  const removeWord = useCallback(
    (id: string) => {
      setData((d) => ({ ...d, words: d.words.filter((w) => w.id !== id) }));
      return persist((r) => r.deleteWord(id));
    },
    [persist],
  );

  const saveSession = useCallback(
    (s: Session) => {
      setData((d) => ({ ...d, sessions: [...d.sessions.filter((x) => x.id !== s.id), s] }));
      return persist((r) => r.putSession(s));
    },
    [persist],
  );

  /** Chấm câu hiện tại, lưu lượt làm, cập nhật lịch ôn của từ. */
  const answer = useCallback(
    (session: Session, selection: number | string) => {
      const now = new Date();
      const out = answerCurrent(session, selection, now);
      if (!out.attempt) return;
      const attempt = out.attempt;
      const current = dataRef.current.words.find((w) => w.id === attempt.wordId);
      // Câu lần đầu: thống kê đúng/sai, rồi (tính lại) một lần ôn FSRS duy nhất cho từ này trong bài.
      const grade = wordGrade(out.session, attempt.wordId);
      const updated: Word | undefined =
        current && !attempt.retry && grade
          ? { ...current, srs: scheduleReview(countAnswer(current.srs, attempt.correct), grade, out.session.id, now) }
          : undefined;
      setData((d) => ({
        words: updated ? d.words.map((w) => (w.id === updated.id ? updated : w)) : d.words,
        sessions: [...d.sessions.filter((s) => s.id !== out.session.id), out.session],
        attempts: [...d.attempts, attempt],
      }));
      void persist(async (r) => {
        // Ghi từ trước: nếu bị gián đoạn giữa chừng thì lần ghi lại tính lại đúng một lần ôn (không trùng).
        if (updated) await r.putWords([updated]);
        await r.putSession(out.session);
        await r.addAttempts([attempt]);
      });
    },
    [persist],
  );

  /** Người học tự đánh giá (Khó/Tốt/Dễ) cho câu vừa trả lời đúng: tính lại lần ôn của từ trong bài này. */
  const rate = useCallback(
    (session: Session, questionId: string, rating: 2 | 3 | 4) => {
      const now = new Date();
      const rated = rateAnswer(session, questionId, rating, now);
      if (rated === session) return;
      const q = rated.questions.find((x) => x.id === questionId);
      const current = q && dataRef.current.words.find((w) => w.id === q.wordId);
      const grade = q && wordGrade(rated, q.wordId);
      const updated: Word | undefined =
        current && q && q.retryOf === undefined && grade
          ? { ...current, srs: scheduleReview(current.srs, grade, rated.id, now) }
          : undefined;
      setData((d) => ({
        ...d,
        words: updated ? d.words.map((w) => (w.id === updated.id ? updated : w)) : d.words,
        sessions: [...d.sessions.filter((s) => s.id !== rated.id), rated],
      }));
      void persist(async (r) => {
        if (updated) await r.putWords([updated]);
        await r.putSession(rated);
      });
    },
    [persist],
  );

  const next = useCallback(
    (session: Session) => saveSession(advance(session)),
    [saveSession],
  );

  const replaceAll = useCallback(
    (d: AppData) => {
      setData(d);
      return persist((r) => r.replaceAll(d));
    },
    [persist],
  );

  return {
    data,
    grammar,
    rawData: raw,
    ready,
    error,
    clearError: () => setError(null),
    upsertWords,
    removeWord,
    saveSession,
    answer,
    rate,
    migration,
    dismissMigration: () => setMigration(null),
    restored,
    dismissRestored: () => setRestored(0),
    next,
    replaceAll,
  };
}

export type AppApi = ReturnType<typeof useAppData>;
