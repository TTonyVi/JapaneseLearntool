import { describe, expect, it } from 'vitest';
import { AiError, MAX_BATCH, buildPrompt, generateBatch } from './gemini.mjs';

const KEY = 'SECRET-KEY-123';
const okResponse = (payload) =>
  new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] }), { status: 200 });

describe('generateBatch', () => {
  it('fails clearly without an API key and never calls the network', async () => {
    let called = false;
    const fetchImpl = async () => {
      called = true;
      return okResponse({ items: [] });
    };
    await expect(generateBatch({ words: ['染みる'], apiKey: '', fetchImpl })).rejects.toMatchObject({ code: 'no_key' });
    expect(called).toBe(false);
  });

  it('caps batch size', async () => {
    const words = Array.from({ length: MAX_BATCH + 1 }, (_, i) => `w${i}`);
    await expect(generateBatch({ words, apiKey: KEY, fetchImpl: async () => okResponse({ items: [] }) })).rejects.toMatchObject({
      code: 'bad_request',
    });
  });

  it('sends the key in a header, never in the URL or prompt, and parses items', async () => {
    let seen;
    const fetchImpl = async (url, init) => {
      seen = { url, init };
      return okResponse({ items: [{ word: '染みる' }] });
    };
    const out = await generateBatch({ words: ['染みる'], apiKey: KEY, model: 'gemini-test', fetchImpl });
    expect(out.items).toHaveLength(1);
    expect(seen.url).not.toContain(KEY);
    expect(seen.url).toContain('gemini-test');
    expect(seen.init.headers['x-goog-api-key']).toBe(KEY);
    expect(seen.init.body).not.toContain(KEY);
  });

  it.each([
    [429, 'rate_limit'],
    [403, 'auth_or_request'],
    [500, 'provider_error'],
  ])('maps HTTP %i to %s without leaking the key', async (status, code) => {
    const fetchImpl = async () => new Response(`error with ${KEY}`, { status });
    const err = await generateBatch({ words: ['x'], apiKey: KEY, fetchImpl }).catch((e) => e);
    expect(err).toBeInstanceOf(AiError);
    expect(err.code).toBe(code);
    expect(err.message).not.toContain(KEY);
  });

  it('rejects malformed JSON from the model', async () => {
    const fetchImpl = async () =>
      new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'not json {' }] } }] }), { status: 200 });
    await expect(generateBatch({ words: ['x'], apiKey: KEY, fetchImpl })).rejects.toMatchObject({ code: 'invalid_json' });
  });

  it('maps timeouts', async () => {
    const fetchImpl = async () => {
      const e = new Error('t');
      e.name = 'TimeoutError';
      throw e;
    };
    await expect(generateBatch({ words: ['x'], apiKey: KEY, fetchImpl })).rejects.toMatchObject({ code: 'timeout' });
  });
});

describe('buildPrompt', () => {
  it('includes repair notes only when given', () => {
    expect(buildPrompt(['染みる'])).not.toContain('Lần trước');
    expect(buildPrompt(['染みる'], { 染みる: ['lỗi'] })).toContain('Lần trước');
  });
});

describe('listModels', () => {
  it('returns only generateContent models without the "models/" prefix', async () => {
    const { listModels } = await import('./gemini.mjs');
    const fetchImpl = async () =>
      new Response(
        JSON.stringify({
          models: [
            { name: 'models/gemini-a', supportedGenerationMethods: ['generateContent'] },
            { name: 'models/embed-b', supportedGenerationMethods: ['embedContent'] },
          ],
        }),
        { status: 200 },
      );
    expect(await listModels({ apiKey: KEY, fetchImpl })).toEqual(['gemini-a']);
  });
});

describe('invalid JSON retry', () => {
  const bad = () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"items": [ "x": ' }] } }] }), { status: 200 });

  it('retries once and succeeds when the second response is valid', async () => {
    let calls = 0;
    const fetchImpl = async () => (++calls === 1 ? bad() : okResponse({ items: [{ word: 'x' }] }));
    const out = await generateBatch({ words: ['x'], apiKey: KEY, fetchImpl });
    expect(calls).toBe(2);
    expect(out.items).toHaveLength(1);
  });

  it('gives up after exactly one retry', async () => {
    let calls = 0;
    const fetchImpl = async () => {
      calls++;
      return bad();
    };
    await expect(generateBatch({ words: ['x'], apiKey: KEY, fetchImpl })).rejects.toMatchObject({ code: 'invalid_json' });
    expect(calls).toBe(2);
  });

  it('does not retry quota errors', async () => {
    let calls = 0;
    const fetchImpl = async () => {
      calls++;
      return new Response('', { status: 429 });
    };
    await expect(generateBatch({ words: ['x'], apiKey: KEY, fetchImpl })).rejects.toMatchObject({ code: 'rate_limit' });
    expect(calls).toBe(1);
  });

  it('sends a response schema', async () => {
    let body;
    const fetchImpl = async (_u, init) => {
      body = JSON.parse(init.body);
      return okResponse({ items: [] });
    };
    await generateBatch({ words: ['x'], apiKey: KEY, fetchImpl });
    expect(body.generationConfig.responseSchema.type).toBe('OBJECT');
  });
});
