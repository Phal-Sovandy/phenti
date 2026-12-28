const KINDS = ['place', 'correction', 'idea'];
const MESSAGE_MIN = 5;
const MESSAGE_MAX = 1000;
const NAME_MAX = 60;
const BODY_MAX = 10_000; // characters, including the Turnstile token
const DAILY_MAX = 300; // for the whole site, so that nobody can fill the database
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Takes suggestions from the map and stores them. Nothing here can read them back. */
export default {
  async fetch(request, env) {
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

      const { kind, placeId, name, message } = suggestion;
      const { meta } = await env.DB.prepare(
        `INSERT INTO suggestions (kind, place_id, name, message) SELECT ?, ?, ?, ?
         WHERE (SELECT COUNT(*) FROM suggestions WHERE created_at > datetime('now', '-1 day')) < ?`,
      )
        .bind(kind, placeId, name, message, DAILY_MAX)
        .run();
      return meta.changes ? answer(201) : answer(429, 'too-many');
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
  const name = clean(data.name).replaceAll('\n', ' ');
  const placeId = data.placeId || null;
  const valid =
    KINDS.includes(data.kind) &&
    message.length >= MESSAGE_MIN &&
    message.length <= MESSAGE_MAX &&
    name.length <= NAME_MAX &&
    (placeId === null || (typeof placeId === 'string' && /^[a-z0-9-]{1,60}$/.test(placeId))) &&
    typeof data.token === 'string' &&
    data.token !== '';
  return valid ? { kind: data.kind, placeId, name: name || null, message, token: data.token } : null;
}

/** Plain text only: control characters could do harm in the terminal that shows the suggestions. */
const clean = (value) =>
  typeof value === 'string' ? value.replaceAll('\r\n', '\n').replace(/[^\P{C}\n\u200b-\u200d]/gu, '').trim() : '';

async function isHuman(token, address, env) {
  const response = await fetch(VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: address }),
  });
  return (await response.json()).success === true;
}
