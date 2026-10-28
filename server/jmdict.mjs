// Kiểm tra "có đồng nghĩa không" bằng từ điển JMdict offline (chỉ mục dựng bởi scripts/build-jmdict.mjs).
// Bảo thủ: hai từ bị coi là liên quan nếu BẤT KỲ mục nào của chúng chung nghĩa tiếng Anh hoặc tham chiếu nhau.
import fs from 'node:fs';

/** Nghĩa tiếng Anh dùng để so sánh: bỏ chú thích trong ngoặc, "to ", chữ hoa, khoảng trắng thừa. */
export function normalizeGloss(g) {
  const s = String(g)
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/^(to|a|an|the)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s.length >= 3 ? s : '';
}

/** @param {{entries: {f:string[], g:string[], x:string[]}[], idx: Record<string, number[]>}} data */
export function createDictionary(data) {
  const lookup = (form) => (data.idx[form] ?? []).map((i) => data.entries[i]);
  return {
    lookup,
    has: (form) => (data.idx[form]?.length ?? 0) > 0,
    /** true nếu a và b chung nghĩa tiếng Anh hoặc một bên tham chiếu (xref/ant) tới bên kia. */
    related(a, b) {
      if (a === b) return true;
      const ea = lookup(a);
      const eb = lookup(b);
      for (const x of ea) {
        for (const y of eb) {
          if (x === y) return true;
          if (x.g.some((g) => y.g.includes(g))) return true;
          if (x.x.some((f) => y.f.includes(f)) || y.x.some((f) => x.f.includes(f))) return true;
        }
      }
      return false;
    },
  };
}

/** Đọc chỉ mục từ đĩa; trả null nếu chưa dựng (tính năng kiểm tra bị tắt, không phải lỗi). */
export function loadDictionary(file) {
  try {
    return createDictionary(JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch {
    return null;
  }
}

/**
 * Loại các từ gây nhầm có thể đồng nghĩa với `word` hoặc `synonym`.
 * Từ không có trong từ điển thì giữ lại (không kiểm tra được) và được liệt kê ở `unknown`.
 * @returns {{kept: string[], dropped: string[], unknown: string[]}}
 */
export function filterWrongSynonyms(dict, word, synonym, wrongs) {
  const kept = [];
  const dropped = [];
  const unknown = [];
  for (const w of wrongs) {
    if (dict.related(w, word) || dict.related(w, synonym)) dropped.push(w);
    else {
      kept.push(w);
      if (!dict.has(w)) unknown.push(w);
    }
  }
  return { kept, dropped, unknown };
}

/** Áp dụng cho các mục AI trả về (vocab): sửa wrongSynonyms tại chỗ, bản sao nông. */
export function checkItems(dict, items) {
  return items.map((it) => {
    if (!it || typeof it !== 'object' || typeof it.synonymJa !== 'string' || !it.synonymJa.trim() || !Array.isArray(it.wrongSynonyms)) return it;
    const wrongs = it.wrongSynonyms.filter((t) => typeof t === 'string').slice(0, 6);
    const r = filterWrongSynonyms(dict, String(it.word ?? ''), it.synonymJa.trim(), wrongs);
    return { ...it, wrongSynonyms: r.kept, synonymCheck: { source: 'jmdict', dropped: r.dropped, unverified: r.unknown } };
  });
}
