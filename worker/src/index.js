import { readMapsLocation } from '../../src/lib/mapsLocation.js';
import { notify } from './telegram.js';

const KINDS = ['place', 'correction', 'idea'];
const MESSAGE_MIN = 5;
const MESSAGE_MAX = 1000;
const NAME_MAX = 60;
const PLACE_MAX = 80;
const BODY_MAX = 10_000; // characters, including the Turnstile token
const DAILY_MAX = 300; // for the whole site, so that nobody can fill the database
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Takes suggestions from the map, stores them and tells the maker. Nothing here can read them back. */
export default {
  async fetch(request, env, context) {
    const origin = request.headers.get('Origin');
    if (!origin || !env.ALLOWED_ORIGINS.split(' ').includes(origin)) return new Response('Not allowed', { status: 403 });

    const headers = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
    const answer = (status, error) => Response.json(error ? { error } : { ok: true }, { status, headers });

    if (new URL(request.url).pathname !== '/suggestions') return answer(404, 'not-found');
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...headers, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' },
      });
    }
    if (request.method !== 'POST') return answer(405, 'method');

    try {
      const address = request.headers.get('CF-Connecting-IP') ?? 'unknown';
      if (!(await env.LIMITER.limit({ key: address })).success) return answer(429, 'too-many');

      const text = await request.text();
      const suggestion = text.length <= BODY_MAX && readSuggestion(text);
      if (!suggestion) return answer(400, 'invalid');
      if (!(await isHuman(suggestion.token, address, env))) return answer(403, 'not-human');

      const { kind, placeId, name, message, newPlace, location } = suggestion;
      const { meta } = await env.DB.prepare(
        `INSERT INTO suggestions (kind, place_id, name, message, new_place, location) SELECT ?, ?, ?, ?, ?, ?
         WHERE (SELECT COUNT(*) FROM suggestions WHERE created_at > datetime('now', '-1 day')) < ?`,
      )
        .bind(kind, placeId, name, message, newPlace, location, DAILY_MAX)
        .run();
      if (!meta.changes) return answer(429, 'too-many');
      context.waitUntil(notify(suggestion, env)); // the visitor does not wait for Telegram
      return answer(201);
    } catch (error) {
      console.error(error);
      return answer(500, 'server');
    }
  },
};

/** @returns the cleaned suggestion, or null when something is missing or wrong */
export function readSuggestion(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;

  const message = clean(data.message);
  const name = oneLine(data.name);
  // Each kind has its own fields. Anything else that is sent along is dropped.
  const placeId = data.kind === 'correction' ? data.placeId || null : null;
  const newPlace = data.kind === 'place' ? oneLine(data.newPlace) : null;
  const location = data.kind === 'place' ? readMapsLocation(data.location) : null;
  const valid =
    KINDS.includes(data.kind) &&
    message.length >= MESSAGE_MIN &&
    message.length <= MESSAGE_MAX &&
    name.length <= NAME_MAX &&
    (placeId === null || (typeof placeId === 'string' && /^[a-z0-9-]{1,60}$/.test(placeId))) &&
    (data.kind !== 'place' || (newPlace && newPlace.length <= PLACE_MAX && location)) &&
    typeof data.token === 'string' &&
    data.token !== '';
  return valid ? { kind: data.kind, placeId, name: name || null, message, newPlace, location, token: data.token } : null;
}

/** Plain text only: control characters could do harm in the terminal that shows the suggestions. */
const clean = (value) =>
  typeof value === 'string' ? value.replaceAll('\r\n', '\n').replace(/[^\P{C}\n\u200b-\u200d]/gu, '').trim() : '';

const oneLine = (value) => clean(value).replaceAll('\n', ' ');

async function isHuman(token, address, env) {
  const response = await fetch(VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: address }),
  });
  return (await response.json()).success === true;
}
