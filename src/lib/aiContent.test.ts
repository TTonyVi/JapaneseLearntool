import { describe, expect, it } from 'vitest';
import { applyAiContent, hasContent, resolveForm, validateAiItem } from './aiContent';
import { generateDrafts } from '../ai/client';
import { buildExplanation } from './explain';
import { matchesScript } from './script';
import { createWord } from './words';
import { seededRng as seeded } from './testRng';
import { generateQuestion, generateQuiz, pickSense } from './quizGen';

const q = (type: string, correct = 'a') => ({
  type,
  questionText: `câu ${type}`,
  options: ['a', 'b', 'c', 'd'].map((id, i) => ({
    id,
    text: type === 'meaning' || type === 'kanji' ? `nghĩa ${type}-${i + 1}` : `あ${type}-${i + 1}`,
  })),
  correctOptionId: correct,
  explanationVi: 'giải thích',
});

const goodItem = (word = '染みる') => ({
  word,
  readingHiragana: 'しみる',
  vietnameseMeaning: 'thấm vào',
  kanjiNotes: [{ kanji: '染', hanViet: 'NHIỄM', meaningVi: 'nhuộm', verified: true }],
  jlptLevel: 'N2',
  jlptLevelVerified: false,
  exampleSentenceJa: '目に煙が染みて、涙が出た。',
  exampleSentenceVi: 'Khói làm cay mắt.',
  exampleFormInSentence: '染みて',
  usageNoteVi: 'Hay đi với 目.',
  questions: ['meaning', 'kanji', 'reading', 'fill', 'usage'].map((t) => q(t)),
  generationStatus: 'generated',
});

describe('validateAiItem', () => {
  it('accepts a valid item and marks unverified level as needs_review', () => {
    const r = validateAiItem(goodItem(), '染みる');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.content.jlptLevel).toBe('unverified');
      expect(r.content.generationStatus).toBe('needs_review');
    }
  });

  it.each([
    ['wrong word id', { word: '見かける' }],
    ['non-hiragana reading', { readingHiragana: 'shimiru' }],
    ['missing meaning', { vietnameseMeaning: '' }],
    ['sentence without the word', { exampleSentenceJa: '今日は晴れです。' }],
    ['questions not an array', { questions: 'x' }],
    ['missing a question type', { questions: ['meaning', 'kanji', 'reading', 'fill'].map((t) => q(t)) }],
    ['duplicated question type', { questions: ['meaning', 'meaning', 'reading', 'fill', 'usage'].map((t) => q(t)) }],
    ['correct option id not present', { questions: ['meaning', 'kanji', 'reading', 'fill', 'usage'].map((t) => q(t, 'zzz')) }],
  ])('rejects: %s', (_label, patch) => {
    const r = validateAiItem({ ...goodItem(), ...patch }, '染みる');
    expect(r.ok).toBe(false);
  });

  it('rejects duplicate option ids and duplicate option texts', () => {
    const dupId = q('meaning');
    dupId.options[1].id = 'a';
    const dupText = q('reading');
    dupText.options[1].text = dupText.options[0].text;
    const base = ['kanji', 'fill', 'usage'].map((t) => q(t));
    expect(validateAiItem({ ...goodItem(), questions: [dupId, ...base, q('reading')] }, '染みる').ok).toBe(false);
    expect(validateAiItem({ ...goodItem(), questions: [q('meaning'), ...base, dupText] }, '染みる').ok).toBe(false);
  });

  it('rejects non-objects', () => {
    expect(validateAiItem(null, 'x').ok).toBe(false);
    expect(validateAiItem('str', 'x').ok).toBe(false);
  });
});

describe('applyAiContent', () => {
  it('keeps id and review stats and makes the word quiz-ready from cache', () => {
    const base = createWord('染みる');
    const stats = { ...base, favorite: true, srs: { ...base.srs, correctCount: 3, box: 2 } };
    const v = validateAiItem(goodItem(), '染みる');
    if (!v.ok) throw new Error('should be valid');
    const merged = applyAiContent(stats, v.content, { provider: 'gemini', model: 'm' });
    expect(merged.id).toBe(stats.id);
    expect(merged.srs.correctCount).toBe(3);
    expect(merged.favorite).toBe(true);
    expect(merged.source).toBe('ai');
    expect(merged.model).toBe('m');
    expect(hasContent(merged)).toBe(true);
    expect(merged.meaningDistractors).toEqual(['nghĩa meaning-2', 'nghĩa meaning-3', 'nghĩa meaning-4']);
    const { questions } = generateQuiz([merged], { allWords: [merged], mode: 'jlpt', rng: Math.random });
    expect(questions.length).toBeGreaterThanOrEqual(4);
  });
});

describe('generateDrafts (client, fake fetch)', () => {
  const json = (body: unknown, status = 200) =>
    Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

  it('accepts valid items and makes a single request', async () => {
    let calls = 0;
    const f = (async () => {
      calls++;
      return json({ provider: 'gemini', model: 'm', items: [goodItem()] });
    }) as typeof fetch;
    const out = await generateDrafts([createWord('染みる')], f);
    expect(out.drafts).toHaveLength(1);
    expect(out.failures).toHaveLength(0);
    expect(calls).toBe(1);
  });

  it('retries invalid items exactly once, then reports them without saving', async () => {
    let calls = 0;
    const bad = { ...goodItem(), readingHiragana: 'x' };
    const f = (async () => {
      calls++;
      return json({ provider: 'gemini', model: 'm', items: [bad] });
    }) as typeof fetch;
    const out = await generateDrafts([createWord('染みる')], f);
    expect(calls).toBe(2);
    expect(out.drafts).toHaveLength(0);
    expect(out.failures[0].wordText).toBe('染みる');
  });

  it('turns quota errors into a Vietnamese message and stops', async () => {
    let calls = 0;
    const f = (async () => {
      calls++;
      return json({ code: 'rate_limit' }, 429);
    }) as typeof fetch;
    const words = ['a', 'b', 'c', 'd', 'e', 'f'].map((t) => createWord(t));
    const out = await generateDrafts(words, f);
    expect(calls).toBe(1);
    expect(out.drafts).toHaveLength(0);
    expect(out.fatal).toContain('quota');
    expect(out.failures).toHaveLength(6);
  });

  it('reports an unreachable server without throwing', async () => {
    const f = (async () => {
      throw new Error('ECONNREFUSED');
    }) as typeof fetch;
    const out = await generateDrafts([createWord('染みる')], f);
    expect(out.fatal).toBeTruthy();
    expect(out.drafts).toHaveLength(0);
  });
});

describe('Japanese-only distractors', () => {
  it('rejects a usage question whose options are Vietnamese', () => {
    const usage = q('usage');
    usage.options[1].text = 'Làm sạch căn phòng sau khi dọn dẹp';
    const others = ['meaning', 'kanji', 'reading', 'fill'].map((x) => q(x));
    expect(validateAiItem({ ...goodItem(), questions: [...others, usage] }, '染みる').ok).toBe(false);
  });

  it('ignores stored Vietnamese distractors when building a usage question', () => {
    const base = createWord('添える', new Date(), {
      reading: 'そえる',
      meaning: 'kèm theo',
      example: { ja: '履歴書に写真を添えて送ってください。', vi: 'Hãy gửi kèm ảnh.', form: '添えて' },
      wrongExamples: ['Tăng tốc độ chạy khi tham gia thi điền kinh', 'Làm sạch căn phòng sau khi dọn dẹp', 'Chia sẻ kinh nghiệm làm việc'],
    });
    const r = generateQuestion('usage', base, { allWords: [base], mode: 'jlpt', rng: Math.random });
    expect('skipped' in r).toBe(true);
  });
});

describe('multi-sense words', () => {
  const extra = {
    vietnameseMeaning: 'kết thúc, chấm dứt',
    exampleSentenceJa: '話し合いは合意に至らず終わった。',
    exampleSentenceVi: 'Cuộc thảo luận kết thúc mà không đạt được thỏa thuận.',
    exampleFormInSentence: '至らず',
    usageNoteVi: 'Dạng phủ định.',
    wrongMeanings: ['bắt đầu', 'tạm hoãn', 'mở rộng'],
    wrongFillOptions: ['始まらず', '延びず', '広がらず'],
    wrongUsageSentences: ['彼は電車に至らず乗った。', 'この本は面白さに至らず売れた。'],
  };

  it('keeps at most one extra sense (the most common) and drops the rest', () => {
    const second = { ...extra, vietnameseMeaning: 'nghĩa hiếm gặp', exampleSentenceJa: '話し合いは染みず終わった。', exampleFormInSentence: '染みず' };
    const r = validateAiItem({ ...goodItem(), extraSenses: [extra, second, second, second] }, '染みる');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.content.extraSenses).toHaveLength(1);
      expect(r.content.extraSenses[0].meaning).toBe(extra.vietnameseMeaning);
    }
  });

  it('accepts valid extra senses and rejects duplicates / bad examples', () => {
    const ok = validateAiItem({ ...goodItem(), extraSenses: [{ ...extra, exampleSentenceJa: '話し合いは染みず終わった。', exampleFormInSentence: '染みず' }] }, '染みる');
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.content.extraSenses).toHaveLength(1);
      expect(ok.content.extraSenses[0].fillDistractors).toHaveLength(3);
    }
    const dupMeaning = validateAiItem({ ...goodItem(), extraSenses: [{ ...extra, vietnameseMeaning: 'thấm vào', exampleSentenceJa: '染みてくる。', exampleFormInSentence: '染みて' }] }, '染みる');
    expect(dupMeaning.ok).toBe(false);
    const noWord = validateAiItem({ ...goodItem(), extraSenses: [{ ...extra, exampleFormInSentence: undefined }] }, '染みる');
    expect(noWord.ok).toBe(false);
    expect(validateAiItem({ ...goodItem(), extraSenses: 'x' }, '染みる').ok).toBe(false);
  });

  const multi = () => {
    const base = createWord('至る', new Date(), {
      reading: 'いたる',
      meaning: 'đến, đạt đến',
      example: { ja: '長い議論の末、結論に至った。', vi: 'Sau tranh luận dài đã đi đến kết luận.', form: '至った' },
      meaningDistractors: ['rời đi', 'quay về', 'ngăn cản'],
      fillDistractors: ['別れた', '消えた', '戻った'],
      wrongExamples: ['彼は駅に至った朝ごはんを食べた。', '雨が至ってから傘を買った。', '昨日は友達と至った。'],
      senses: [
        {
          meaning: 'kết thúc, chấm dứt',
          example: { ja: '話し合いは合意に至らず終わった。', vi: 'Kết thúc mà không đạt thỏa thuận.', form: '至らず' },
          note: '',
          meaningDistractors: ['bắt đầu', 'tạm hoãn', 'mở rộng'],
          fillDistractors: ['始まらず', '延びず', '広がらず'],
          wrongExamples: ['彼は電車に至らず乗った。', 'この本は至らず売れた。', '雨が至らず降った。'],
        },
      ],
    });
    return base;
  };

  it('uses one consistent sense for all questions of a word and varies between runs', () => {
    const w = multi();
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const { questions } = generateQuiz([w], { allWords: [w], mode: 'jlpt', rng: seeded(seed) });
      const meaningQ = questions.find((q) => q.type === 'meaning')!;
      const fillQ = questions.find((q) => q.type === 'fill')!;
      const chosen = meaningQ.options[meaningQ.correctIndex];
      seen.add(chosen);
      // câu điền từ phải thuộc cùng nghĩa với câu hỏi nghĩa
      const sentenceMatches = chosen === 'kết thúc, chấm dứt' ? fillQ.prompt.includes('合意に') : fillQ.prompt.includes('結論に');
      expect(sentenceMatches).toBe(true);
      // nghĩa còn lại không bị dùng làm đáp án nhiễu
      const otherMeaning = chosen === 'kết thúc, chấm dứt' ? 'đến, đạt đến' : 'kết thúc, chấm dứt';
      expect(meaningQ.options).not.toContain(otherMeaning);
      // từ nhiều nghĩa luôn hỏi theo ngữ cảnh câu ví dụ
      expect(meaningQ.prompt).toContain('。');
    }
    expect(seen.size).toBe(2);
  });

  it('single-sense words are unchanged and other meanings show in the snapshot', () => {
    const w = multi();
    const single = { ...w, senses: undefined };
    expect(pickSense(single, Math.random)).toBe(single);
    const view = pickSense(w, () => 0.99);
    expect(view.meaning).toBe('kết thúc, chấm dứt');
    expect(view.senses?.map((s) => s.meaning)).toEqual(['đến, đạt đến']);
  });
});

describe('conjugated forms in example sentences', () => {
  it('accepts a conjugated verb even when the declared form is missing or wrong', () => {
    const base = {
      ...goodItem('述べる'),
      readingHiragana: 'のべる',
      vietnameseMeaning: 'trình bày',
      kanjiNotes: [],
      exampleSentenceJa: '彼は会議で自分の意見を述べた。',
      exampleSentenceVi: 'Anh ấy đã trình bày ý kiến trong cuộc họp.',
    };
    for (const declared of [undefined, '', '述べる', '述べて']) {
      const r = validateAiItem({ ...base, exampleFormInSentence: declared }, '述べる');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.content.exampleFormInSentence).toBe('述べた');
    }
  });

  it('infers the form and stops before particles', () => {
    expect(resolveForm('意見を述べるのに時間がかかる。', '述べる')).toEqual({ ok: true, form: undefined });
    expect(resolveForm('意見を述べるのに時間がかかる。', '述べる', '述べる')).toEqual({ ok: true, form: '述べる' });
    // dạng chia + trợ từ: dừng trước trợ từ
    expect(resolveForm('意見を述べたのに誰も聞かない。', '述べる')).toEqual({ ok: true, form: '述べた' });
    expect(resolveForm('意見を述べています。', '述べる')).toEqual({ ok: true, form: '述べています' });
    expect(resolveForm('意見を述べて、帰った。', '述べる')).toEqual({ ok: true, form: '述べて' });
  });

  it('still rejects sentences that do not contain the word at all', () => {
    expect(resolveForm('今日は天気がいい。', '述べる').ok).toBe(false);
    expect(resolveForm('今日は天気がいい。', '至る').ok).toBe(false);
  });

  it('keeps the dictionary form when it appears in the sentence', () => {
    expect(resolveForm('意見を述べる。', '述べる')).toEqual({ ok: true, form: undefined });
  });
  it('từ chối câu hỏi nghĩa có đáp án là định nghĩa tiếng Nhật', () => {
    const item = goodItem();
    item.questions[0].options[1].text = '他人のために進んで面倒を見る形';
    expect(validateAiItem(item, '染みる').ok).toBe(false);
  });
  it('câu hỏi nghĩa không lẫn định nghĩa tiếng Nhật vào đáp án nhiễu', () => {
    const w = createWord('怠ける', new Date('2026-01-01'), {
      meaning: 'lười biếng, trốn việc',
      meaningDistractors: ['他人のために進んで面倒を見る形', 'しなくてもよいことを一生懸命すること', 'siêng năng làm việc', 'làm việc chăm chỉ', 'giúp đỡ người khác'],
    });
    const r = generateQuestion('meaning', w, { allWords: [w], mode: 'jlpt', rng: Math.random });
    expect('question' in r).toBe(true);
    if ('question' in r) {
      expect(r.question.options.some((o) => /[぀-ヿ一-鿿]/.test(o))).toBe(false);
      expect(r.question.options).toHaveLength(4);
    }
  });
});

describe('synonym question (loại thứ 6)', () => {
  const base = createWord('延期', new Date(), {
    reading: 'えんき',
    meaning: 'hoãn',
    example: { ja: '会議を来週に延期した。', vi: 'Hoãn họp sang tuần sau.' },
    synonym: '先送り',
    synonymDistractors: ['中止', '前倒し', '開催'],
  });
  const ctx = (words = [base]) => ({ allWords: words, mode: 'jlpt' as const, rng: seeded(3) });

  it('builds a 4-option question with the synonym as the correct answer', () => {
    const r = generateQuestion('synonym', base, ctx());
    if (!('question' in r)) throw new Error('bị bỏ qua');
    expect(r.question.prompt).toContain('延期');
    expect(r.question.options).toHaveLength(4);
    expect(r.question.options[r.question.correctIndex]).toBe('先送り');
    expect(r.question.options).not.toContain('延期');
  });

  it('skips with a reason when the word has no synonym', () => {
    const w = { ...base, synonym: undefined };
    const r = generateQuestion('synonym', w, ctx([w]));
    expect('skipped' in r && r.skipped.reason.length > 5).toBe(true);
  });

  it('tops up missing distractors from other words but never uses the word itself', () => {
    const other = createWord('中止', new Date(), { meaning: 'dừng' });
    const w = { ...base, synonymDistractors: ['延期', 'ちゅうし'] };
    const r = generateQuestion('synonym', w, ctx([w, other, createWord('開催'), createWord('延長')]));
    if (!('question' in r)) throw new Error('bị bỏ qua');
    expect(r.question.options.filter((o) => o === '延期')).toHaveLength(0);
    expect(new Set(r.question.options).size).toBe(4);
  });

  it('never fills from words that could be synonyms (same meaning, linked synonym)', () => {
    const sameMeaning = createWord('先延ばし', new Date(), { meaning: 'hoãn' });
    const isSynonymOfTarget = createWord('先送り', new Date(), { meaning: 'dời lại' });
    const linked = createWord('繰り延べ', new Date(), { meaning: 'dời', synonym: '延期' });
    const safe = createWord('中止', new Date(), { meaning: 'dừng' });
    const w = { ...base, synonymDistractors: ['前倒し'] };
    for (let seed = 1; seed < 20; seed++) {
      const r = generateQuestion('synonym', w, { allWords: [w, sameMeaning, isSynonymOfTarget, linked, safe, createWord('開催'), createWord('延長')], mode: 'jlpt', rng: seeded(seed) });
      if (!('question' in r)) throw new Error('bị bỏ qua');
      for (const bad of ['先延ばし', '繰り延べ']) expect(r.question.options).not.toContain(bad);
      expect(r.question.options.filter((o) => o === '先送り')).toHaveLength(1);
    }
  });

  it('accepts optional AI synonym fields and stores them', () => {
    const v = validateAiItem({ ...goodItem(), synonymJa: '染み込む', synonymReading: 'しみこむ', synonymMeaningVi: 'thấm sâu', wrongSynonyms: ['染める', '染める', '染みる', 'vietnamese', '濡れる', '覆う'] }, '染みる');
    if (!v.ok) throw new Error(v.errors.join(';'));
    expect(v.content.synonym).toBe('染み込む');
    expect(v.content.synonymReading).toBe('しみこむ');
    expect(v.content.synonymMeaning).toBe('thấm sâu');
    expect(v.content.wrongSynonyms).toEqual(['染める', '濡れる', '覆う']);
    const w = applyAiContent(createWord('染みる'), v.content, { provider: 'x', model: 'y' });
    expect(w.synonym).toBe('染み込む');
  });

  it('treats a missing or invalid AI synonym as "none", not an error, and keeps the old one', () => {
    const none = validateAiItem(goodItem(), '染みる');
    if (!none.ok) throw new Error('phải hợp lệ');
    expect(none.content.synonym).toBeUndefined();
    const bad = validateAiItem({ ...goodItem(), synonymJa: 'soak', wrongSynonyms: ['a'] }, '染みる');
    if (!bad.ok) throw new Error('phải hợp lệ');
    expect(bad.content.synonym).toBeUndefined();
    const old = createWord('染みる', new Date(), { synonym: '染み込む', synonymDistractors: ['染める'] });
    expect(applyAiContent(old, none.content, { provider: 'x', model: 'y' }).synonym).toBe('染み込む');
  });
});

describe('fill-in-the-blank orthography', () => {
  it('drops hiragana-only renderings of kanji words but keeps the word and kana-native mimetic words', () => {
    const fill = q('fill');
    fill.options[0].text = '着々と';
    fill.options[1].text = 'にらんで';
    fill.options[2].text = 'じわじわと';
    fill.options[3].text = '徐々に';
    const others = ['meaning', 'kanji', 'reading', 'usage'].map((x) => q(x));
    const r = validateAiItem({ ...goodItem(), questions: [...others, fill] }, '染みる');
    if (!r.ok) throw new Error(r.errors.join(';'));
    const w = applyAiContent(createWord('染みる'), r.content, { provider: 'x', model: 'y' });
    expect(w.fillDistractors).toEqual(['じわじわと', '徐々に']);
  });

  it('accepts typical kana-only mimetic words and katakana as distractors', () => {
    for (const t of ['こつこつ', 'どんどん', 'はっきり', 'うっかり', 'のんびり', 'そろそろと', 'スムーズに']) expect(matchesScript('着々と', t)).toBe(true);
    for (const t of ['にらんで', 'さからって', 'たよる']) expect(matchesScript('頼り', t)).toBe(false);
    expect(matchesScript('ほとんど', 'にらんで')).toBe(true);
  });

  it('drops hiragana-only stored distractors from the question and tops up with kanji words', () => {
    const w = createWord('頼る', new Date(), {
      reading: 'たよる',
      meaning: 'dựa vào',
      example: { ja: '困ったときは周囲の人を頼りなさい。', vi: 'Hãy dựa vào mọi người.', form: '頼り' },
      fillDistractors: ['にらんで', 'さからって', '担いで', '逆らって', '睨んで'],
    });
    const r = generateQuestion('fill', w, { allWords: [w], mode: 'jlpt', rng: seeded(2) });
    if (!('question' in r)) throw new Error('bị bỏ qua');
    expect(r.question.options).toHaveLength(4);
    r.question.options.forEach((o) => expect(/[一-鿿]/.test(o)).toBe(true));
  });
});

describe('explanation of synonym question', () => {
  it('shows the synonym with reading and meaning', () => {
    const w = createWord('延期', new Date(), { reading: 'えんき', meaning: 'hoãn', example: { ja: '会議を延期した。', vi: 'Hoãn họp.' }, synonym: '先送り', synonymReading: 'さきおくり', synonymMeaning: 'dời lại', synonymDistractors: ['中止', '前倒し', '開催'] });
    const r = generateQuestion('synonym', w, { allWords: [w], mode: 'jlpt', rng: seeded(1) });
    if (!('question' in r)) throw new Error('bị bỏ qua');
    const e = buildExplanation(r.question, r.question.correctIndex);
    expect(e.synonym).toEqual({ text: '先送り', reading: 'さきおくり', meaning: 'dời lại' });
    const wrong = buildExplanation(r.question, (r.question.correctIndex + 1) % 4);
    expect(wrong.synonym?.text).toBe('先送り');
  });
});
