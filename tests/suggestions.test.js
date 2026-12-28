import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker, { readSuggestion } from '../worker/src/index.js';

const SITE = 'https://phenti.vercel.app';
const GOOD = { kind: 'place', message: 'Please add Phnom Tamao', name: 'Dara', token: 'proof' };

let env;
let rows;

beforeEach(() => {
  rows = [];
  env = {
    ALLOWED_ORIGINS: `${SITE} http://localhost:5173`,
    TURNSTILE_SECRET: 'secret',
    LIMITER: { limit: vi.fn(async () => ({ success: true })) },
    DB: { prepare: () => ({ bind: (...values) => ({ run: async () => ({ meta: { changes: rows.push(values) && 1 } }) }) }) },
  };
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: true })));
});

afterEach(() => vi.unstubAllGlobals());

const send = (body, { origin = SITE, method = 'POST', path = '/suggestions' } = {}) =>
  worker.fetch(
    new Request(`https://backend.test${path}`, {
      method,
      headers: { Origin: origin, 'CF-Connecting-IP': '203.0.113.7' },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    }),
    env,
  );

describe('suggestions backend', () => {
  it('stores a suggestion, without the address of the sender', async () => {
    const response = await send({ ...GOOD, placeId: 'koh-ker' });
    expect(response.status).toBe(201);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect(rows).toEqual([['place', 'koh-ker', 'Dara', 'Please add Phnom Tamao', 300]]);
  });

  it('refuses other websites', async () => {
    expect((await send(GOOD, { origin: 'https://evil.test' })).status).toBe(403);
    expect(rows).toEqual([]);
  });

  it('refuses senders who fail the human check', async () => {
    fetch.mockResolvedValue(Response.json({ success: false }));
    expect((await send(GOOD)).status).toBe(403);
    expect(rows).toEqual([]);
  });

  it('refuses too many at once', async () => {
    env.LIMITER.limit.mockResolvedValue({ success: false });
    expect((await send(GOOD)).status).toBe(429);
    expect(rows).toEqual([]);
  });

  it('hides what went wrong inside', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetch.mockRejectedValue(new Error('private detail'));
    const response = await send(GOOD);
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'server' });
  });

  it('has no way to read suggestions', async () => {
    expect((await send(null, { method: 'GET' })).status).toBe(405);
  });

  it.each([
    ['no message', { ...GOOD, message: '   ' }],
    ['a long message', { ...GOOD, message: 'x'.repeat(1001) }],
    ['a long name', { ...GOOD, name: 'x'.repeat(61) }],
    ['an unknown kind', { ...GOOD, kind: 'spam' }],
    ['a strange place', { ...GOOD, placeId: '../x' }],
    ['no proof', { ...GOOD, token: undefined }],
    ['nothing', null],
  ])('refuses %s', async (_, body) => {
    expect((await send(body)).status).toBe(400);
  });

  it('keeps Khmer and new lines, and removes control characters', () => {
    const { message } = readSuggestion(JSON.stringify({ ...GOOD, message: 'សួស្តី\u200bខ្មែរ\r\n\u001b[31mred' }));
    expect(message).toBe('សួស្តី\u200bខ្មែរ\n[31mred');
  });
});
