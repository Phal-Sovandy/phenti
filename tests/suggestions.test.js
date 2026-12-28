import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readMapsLocation } from '../src/lib/mapsLocation.js';
import worker, { readSuggestion, visitorKey } from '../worker/src/index.js';

const SITE = 'https://phenti.vercel.app';
const GOOD = { kind: 'correction', placeId: 'koh-ker', message: 'It opens at 7:30', name: 'Dara', token: 'proof' };
const MAPS = 'https://maps.app.goo.gl/AbC123';
const NEW_PLACE = { kind: 'place', newPlace: 'Phnom Tamao', province: 'Takeo', location: MAPS, message: 'A forest zoo', token: 'proof' };

let env;
let rows;
let queries;
let background; // work that goes on after the answer

beforeEach(() => {
  rows = [];
  queries = [];
  background = [];
  env = {
    ALLOWED_ORIGINS: `${SITE} http://localhost:5173`,
    TURNSTILE_SECRET: 'secret',
    LIMITER: { limit: vi.fn(async () => ({ success: true })) },
    DB: {
      prepare: (sql) => {
        queries.push(sql);
        return { bind: (...values) => ({ run: async () => ({ meta: { changes: rows.push(values) && 1 } }) }) };
      },
    },
  };
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: true })));
});

afterEach(() => vi.unstubAllGlobals());

const send = (body, { origin = SITE, method = 'POST', path = '/suggestions', type = 'application/json' } = {}) =>
  worker.fetch(
    new Request(`https://backend.test${path}`, {
      method,
      headers: { Origin: origin, 'Content-Type': type, 'CF-Connecting-IP': '203.0.113.7' },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
    }),
    env,
    { waitUntil: (work) => background.push(work) },
  );

describe('suggestions backend', () => {
  it('stores a suggestion, without the address of the sender', async () => {
    const response = await send(GOOD);
    expect(response.status).toBe(201);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect(rows).toEqual([['correction', 'koh-ker', 'Dara', 'It opens at 7:30', null, null, null, 300]]);
  });

  it('stores a new place with its name, province and location, and drops fields of other kinds', async () => {
    expect((await send({ ...NEW_PLACE, placeId: 'koh-ker' })).status).toBe(201);
    await send({ ...NEW_PLACE, kind: 'idea' });
    expect(rows).toEqual([
      ['place', null, null, 'A forest zoo', 'Phnom Tamao', 'Takeo', MAPS, 300],
      ['idea', null, null, 'A forest zoo', null, null, null, 300],
    ]);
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

  it('never puts what visitors write into the SQL', async () => {
    const attack = "x'); DROP TABLE suggestions; --";
    await send(GOOD);
    await send({ ...NEW_PLACE, newPlace: attack, message: attack, name: attack });
    expect(queries[1]).toBe(queries[0]);
    expect(rows[1]).toEqual(['place', null, attack, attack, attack, 'Takeo', MAPS, 300]);
  });

  it('refuses very long requests and other content types before the human check', async () => {
    expect((await send({ ...GOOD, extra: 'x'.repeat(20_000) })).status).toBe(413);
    expect((await send(GOOD, { type: 'text/plain' })).status).toBe(415);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('accepts the longest suggestion in Khmer', async () => {
    expect((await send({ ...GOOD, message: 'ខ'.repeat(1000), token: 'x'.repeat(2048) })).status).toBe(201);
  });

  it.each([
    ['203.0.113.7', '203.0.113.7'],
    ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2'],
    ['2001:db8:1:2::9', '2001:db8:1:2'],
    ['2001:db8::1', '2001:db8:0:0'],
    ['::1', '0:0:0:0'],
  ])('counts %s as %s', (address, key) => expect(visitorKey(address)).toBe(key));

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
    ['a new place without a name', { ...NEW_PLACE, newPlace: ' ' }],
    ['a new place without a province', { ...NEW_PLACE, province: '' }],
    ['an unknown province', { ...NEW_PLACE, province: 'Atlantis' }],
    ['a new place without a location', { ...NEW_PLACE, location: '' }],
    ['a location on another website', { ...NEW_PLACE, location: 'https://evil.test/maps' }],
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

describe('Telegram message', () => {
  const messages = () => fetch.mock.calls.filter(([url]) => url.startsWith('https://api.telegram.org/'));

  beforeEach(() => Object.assign(env, { TELEGRAM_BOT_TOKEN: '1:bot', TELEGRAM_CHAT_ID: '42' }));

  it('sends each stored suggestion as plain text', async () => {
    await send({ ...GOOD, message: '<b>Hi</b>' });
    await Promise.all(background);
    const [[url, { body }]] = messages();
    expect(url).toBe('https://api.telegram.org/bot1:bot/sendMessage');
    expect(JSON.parse(body)).toEqual({
      chat_id: '42',
      text: 'Correction from Dara\nhttps://phenti.vercel.app/#koh-ker\n\n<b>Hi</b>',
      link_preview_options: { is_disabled: true },
    });
  });

  it('shows the name, province and location of a new place', async () => {
    await send(NEW_PLACE);
    await Promise.all(background);
    expect(JSON.parse(messages()[0][1].body).text).toBe(`New place\nPhnom Tamao\nTakeo\n${MAPS}\n\nA forest zoo`);
  });

  it('stays quiet until it is set up, and for refused suggestions', async () => {
    await send({ ...GOOD, message: '' });
    delete env.TELEGRAM_BOT_TOKEN;
    expect((await send(GOOD)).status).toBe(201);
    await Promise.all(background);
    expect(messages()).toEqual([]);
  });

  it('keeps the suggestion when Telegram fails, without logging the token', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    fetch.mockImplementation(async (url) => {
      if (url.includes('telegram')) throw new Error(`failed: ${url}`);
      return Response.json({ success: true });
    });
    expect((await send(GOOD)).status).toBe(201);
    await Promise.all(background);
    expect(rows).toHaveLength(1);
    expect(JSON.stringify(log.mock.calls)).not.toContain('1:bot');
  });
});

describe('Google Maps location', () => {
  it.each([
    [MAPS, MAPS],
    [`Phnom Tamao\n${MAPS}`, MAPS],
    ['maps.app.goo.gl/AbC123', MAPS],
    ['http://goo.gl/maps/xyz', 'https://goo.gl/maps/xyz'],
    ['https://www.google.com/maps/place/X/@11.3,104.8,15z', 'https://www.google.com/maps/place/X/@11.3,104.8,15z'],
    ['https://www.google.com.kh/maps?q=11.3,104.8', 'https://www.google.com.kh/maps?q=11.3,104.8'],
    ['https://maps.google.com/?q=11.3,104.8', 'https://maps.google.com/?q=11.3,104.8'],
    ['11.3014, 104.8005', 'https://www.google.com/maps/search/?api=1&query=11.3014,104.8005'],
  ])('accepts %s', (text, link) => expect(readMapsLocation(text)).toBe(link));

  it.each([
    'Phnom Penh',
    'https://evil.test/maps/place',
    'https://google.com.evil.test/maps/',
    'https://www.google.com/url?q=https://evil.test',
    'https://www.google.com@evil.test/maps/',
    'javascript:alert(1)//google.com/maps/',
    '95.1, 104.8',
    '',
    undefined,
  ])('refuses %s', (text) => {
    const link = readMapsLocation(text);
    if (text?.startsWith('javascript')) expect(link).toBe('https://google.com/maps/'); // only the harmless part is kept
    else expect(link).toBe(null);
  });
});
