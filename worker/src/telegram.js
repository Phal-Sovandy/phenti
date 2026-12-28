const KIND_NAMES = { place: 'New place', correction: 'Correction', idea: 'Idea' };
const SITE = 'https://phenti.vercel.app';

/**
 * Tells the maker about a new suggestion. Does nothing until Telegram is set up ("npm run telegram").
 * It never throws: the suggestion is already stored, so a problem here must not reach the visitor.
 */
export async function notify({ kind, placeId, name, message, newPlace, province, location }, env) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const title = `${KIND_NAMES[kind]}${name ? ` from ${name}` : ''}`;
  try {
    const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        // Without parse_mode this is plain text, so visitors cannot format it or hide links in it.
        text: [title, newPlace, province, location, placeId && `${SITE}/#${placeId}`, '', message]
          .filter((line) => line !== null)
          .join('\n'),
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) console.error(`Telegram answered ${response.status}`);
  } catch (error) {
    console.error(`Telegram could not be reached: ${error.name}`); // the full error could contain the token
  }
}
