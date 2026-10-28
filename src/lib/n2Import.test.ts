import { describe, expect, it } from 'vitest';
import { N2_GRAMMAR } from '../data/n2Grammar';
import { planSeedImport, seedToWord } from './n2Import';
import { generateGrammarQuiz, hasGrammarContent } from './grammar';
import { seededRng } from './testRng';
import { GRAMMAR_QUESTION_TYPES } from '../types';

const NOW = new Date('2026-01-10T09:00:00');

describe('bộ ngữ pháp N2 có sẵn', () => {
  it('có đủ 123 mẫu với tên không trùng', () => {
    expect(N2_GRAMMAR).toHaveLength(123);
    expect(new Set(N2_GRAMMAR.map((s) => s.text)).size).toBe(123);
  });

  it('mọi mẫu tạo đủ 5 câu trắc nghiệm hợp lệ, không bị bỏ qua', () => {
    const words = N2_GRAMMAR.map((s) => seedToWord(s, NOW));
    words.forEach((w) => expect(hasGrammarContent(w)).toBe(true));
    const { questions, skipped } = generateGrammarQuiz(words, { allPoints: words, rng: seededRng(7) });
    expect(skipped).toEqual([]);
    expect(questions).toHaveLength(123 * GRAMMAR_QUESTION_TYPES.length);
    for (const q of questions) {
      expect(q.kind).toBe('choice');
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.correctIndex]).toBeTruthy();
      if (q.type === 'g_fill') expect(q.prompt).toContain('＿＿＿');
    }
  });

  it('chỉ nạp mẫu chưa có và không ghi đè mẫu người dùng đã có', () => {
    const mine = seedToWord(N2_GRAMMAR[0], NOW);
    mine.meaning = 'nghĩa do tôi sửa';
    const { fresh, skipped } = planSeedImport(N2_GRAMMAR, [mine], NOW);
    expect(skipped).toBe(1);
    expect(fresh).toHaveLength(122);
    expect(fresh.some((w) => w.text === mine.text)).toBe(false);
    expect(planSeedImport(N2_GRAMMAR, [...fresh, mine], NOW).fresh).toHaveLength(0);
  });
  it('gắn bài cho mẫu đã nạp trước đó mà không đổi nội dung', () => {
    const old = seedToWord(N2_GRAMMAR[1], NOW);
    old.grammar = { ...old.grammar!, lesson: undefined };
    old.meaning = 'nghĩa tôi đã sửa';
    const { tagged } = planSeedImport(N2_GRAMMAR, [old], NOW);
    expect(tagged).toHaveLength(1);
    expect(tagged[0].grammar?.lesson).toBe(N2_GRAMMAR[1].lesson);
    expect(tagged[0].meaning).toBe('nghĩa tôi đã sửa');
  });
  it('đổi tên mẫu trùng đã nạp từ bản cũ (có ghi chú nghĩa) sang tên đánh số', () => {
    const seed = N2_GRAMMAR.find((s) => s.legacyText)!;
    const old = seedToWord({ ...seed, text: seed.legacyText! }, NOW);
    const { fresh, tagged } = planSeedImport(N2_GRAMMAR, [old], NOW);
    const renamed = tagged.find((w) => w.id === old.id)!;
    expect(renamed.text).toBe(seed.text);
    expect(fresh.some((w) => w.text === seed.text)).toBe(false);
    expect(N2_GRAMMAR.every((s) => !s.legacyText || s.text !== s.legacyText)).toBe(true);
  });
  it('chỉ tạo các loại câu hỏi được chọn', () => {
    const words = N2_GRAMMAR.slice(0, 5).map((s) => seedToWord(s, NOW));
    const { questions } = generateGrammarQuiz(words, { allPoints: words, rng: seededRng(3) }, ['g_fill', 'g_compare']);
    expect(questions).toHaveLength(10);
    expect(new Set(questions.map((q) => q.type))).toEqual(new Set(['g_fill', 'g_compare']));
  });
  it('mẫu nhiều nghĩa: ý nghĩa/so sánh hỏi bằng câu hoàn chỉnh, kết hợp/cách dùng nêu rõ ý nghĩa; không có số thứ tự', () => {
    const multi = N2_GRAMMAR.filter((s) => /[①-⑳\d]$/.test(s.text));
    expect(multi.length).toBeGreaterThan(10);
    const words = multi.map((s) => seedToWord(s, NOW));
    const { questions } = generateGrammarQuiz(words, { allPoints: words, rng: seededRng(11) });
    for (const q of questions.filter((x) => x.type !== 'g_fill')) {
      expect(q.prompt).not.toContain(q.word.text); // tên kèm số ①/1
      expect(q.prompt).not.toMatch(/[①-⑳]/);
      if (q.type === 'g_meaning' || q.type === 'g_compare') expect(q.prompt).toContain(q.word.grammar!.showcase!.ja);
      else {
        expect(q.prompt).toContain(q.word.meaning);
        expect(q.prompt).not.toContain(q.word.grammar!.showcase!.ja);
      }
      // Câu ý nghĩa không được lộ chính ý nghĩa đúng.
      if (q.type === 'g_meaning') expect(q.prompt).not.toContain(q.word.meaning);
    }
    // Mẫu chỉ có một nghĩa giữ nguyên cách hỏi cũ.
    const single = seedToWord(N2_GRAMMAR.find((s) => !/[①-⑳\d]$/.test(s.text))!, NOW);
    const q = generateGrammarQuiz([single], { allPoints: [single], rng: seededRng(2) }, ['g_meaning']).questions[0];
    expect(q.prompt).toContain(single.text);
    expect(q.prompt).not.toContain(single.grammar!.showcase!.ja);
  });
});
