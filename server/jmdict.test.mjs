import { describe, expect, it } from 'vitest';
import { checkItems, createDictionary, filterWrongSynonyms, normalizeGloss } from './jmdict.mjs';

const dict = createDictionary({
  entries: [
    { f: ['延期', 'えんき'], g: ['postponement', 'deferment'], x: [] },
    { f: ['先送り', 'さきおくり'], g: ['postponement', 'putting off'], x: [] },
    { f: ['中止', 'ちゅうし'], g: ['stoppage', 'cancellation'], x: [] },
    { f: ['日延べ', 'ひのべ'], g: ['delay'], x: ['延期'] },
    { f: ['開催', 'かいさい'], g: ['holding (a meeting)'], x: [] },
  ],
  idx: { 延期: [0], えんき: [0], 先送り: [1], 中止: [2], 日延べ: [3], 開催: [4] },
});

describe('JMdict synonym check', () => {
  it('normalizes glosses', () => {
    expect(normalizeGloss('To Postpone (an event)')).toBe('postpone');
    expect(normalizeGloss('a')).toBe('');
  });

  it('detects shared glosses and xrefs in either direction', () => {
    expect(dict.related('延期', '先送り')).toBe(true);
    expect(dict.related('日延べ', '延期')).toBe(true);
    expect(dict.related('延期', '中止')).toBe(false);
  });

  it('drops possible synonyms from distractors and flags unknown words', () => {
    const r = filterWrongSynonyms(dict, '延期', '先送り', ['日延べ', '先送り', '中止', '開催', '謎の語']);
    expect(r.dropped).toEqual(['日延べ', '先送り']);
    expect(r.kept).toEqual(['中止', '開催', '謎の語']);
    expect(r.unknown).toEqual(['謎の語']);
  });

  it('rewrites AI items and leaves items without a synonym untouched', () => {
    const items = [
      { word: '延期', synonymJa: '先送り', wrongSynonyms: ['日延べ', '中止', '開催'] },
      { word: '無駄' },
    ];
    const out = checkItems(dict, items);
    expect(out[0].wrongSynonyms).toEqual(['中止', '開催']);
    expect(out[0].synonymCheck.dropped).toEqual(['日延べ']);
    expect(out[1]).toBe(items[1]);
  });
});
