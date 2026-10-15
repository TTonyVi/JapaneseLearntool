export type Rng = () => number;

/** Fisher–Yates không thiên lệch. Trả về mảng mới. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Xáo trộn bằng Fisher–Yates, sau đó sắp lại tham lam để cùng một từ không xuất hiện
 * lặp lại trong cửa sổ các câu gần nhất khi số từ cho phép (cửa sổ = min(4, số từ - 1)).
 * Nếu không thể, nới lỏng dần cửa sổ.
 */
export function shuffleSpread<T>(items: readonly T[], keyOf: (t: T) => string, rng: Rng = Math.random): T[] {
  const pending = shuffle(items, rng);
  const distinct = new Set(pending.map(keyOf)).size;
  const remaining = new Map<string, number>();
  pending.forEach((p) => remaining.set(keyOf(p), (remaining.get(keyOf(p)) ?? 0) + 1));
  const result: T[] = [];
  while (pending.length > 0) {
    let w = Math.min(4, distinct - 1, result.length);
    let idx = -1;
    while (w >= 0 && idx === -1) {
      const recent = new Set(result.slice(result.length - w).map(keyOf));
      // Trong các câu hợp lệ, ưu tiên từ còn nhiều câu nhất để không bị dồn về cuối.
      let best = 0;
      pending.forEach((p, i) => {
        if (recent.has(keyOf(p))) return;
        const left = remaining.get(keyOf(p)) ?? 0;
        if (left > best) {
          best = left;
          idx = i;
        }
      });
      w--;
    }
    if (idx === -1) idx = 0;
    const [picked] = pending.splice(idx, 1);
    remaining.set(keyOf(picked), (remaining.get(keyOf(picked)) ?? 1) - 1);
    result.push(picked);
  }
  return result;
}

export function newId(): string {
  return globalThis.crypto.randomUUID();
}
