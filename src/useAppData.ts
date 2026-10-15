import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppData, Session, Word } from './types';
import { isGrammarType } from './types';
import { createIdbRepo, type Repo } from './storage/idb';
import { applyAnswer } from './lib/srs';
import { advance, answerCurrent } from './lib/session';

const EMPTY: AppData = { words: [], sessions: [], attempts: [] };

export function useAppData() {
  const repoRef = useRef<Repo | null>(null);
  const [raw, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dataRef = useRef<AppData>(EMPTY);
  dataRef.current = raw;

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
        setData(await repo.loadAll());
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
      const updated: Word | undefined = current && !attempt.retry
        ? { ...current, srs: applyAnswer(current.srs, attempt.correct, now) }
        : undefined;
      setData((d) => ({
        words: updated ? d.words.map((w) => (w.id === updated.id ? updated : w)) : d.words,
        sessions: [...d.sessions.filter((s) => s.id !== out.session.id), out.session],
        attempts: [...d.attempts, attempt],
      }));
      void persist(async (r) => {
        await r.putSession(out.session);
        await r.addAttempts([attempt]);
        if (updated) await r.putWords([updated]);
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
    next,
    replaceAll,
  };
}

export type AppApi = ReturnType<typeof useAppData>;
