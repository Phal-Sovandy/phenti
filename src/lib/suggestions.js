import { SUGGESTIONS } from '../data/suggestions.js';

const MESSAGES = {
  'too-many': 'That is a lot of suggestions at once. Please try again later.',
  'not-human': 'The check that you are human did not work. Please try again.',
  invalid: 'Something in the form is missing or too long.',
};
const FAILED = 'It could not be sent. Check your connection and try again.';

/** Sends a suggestion. Fails with a message that can be shown to the visitor. */
export async function sendSuggestion(suggestion) {
  let error;
  try {
    const response = await fetch(`${SUGGESTIONS.url}/suggestions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(suggestion),
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) return;
    ({ error } = await response.json());
  } catch {
    // no connection, or an answer that is not from our backend
  }
  throw new Error(MESSAGES[error] ?? FAILED);
}

const TURNSTILE = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let turnstile;

/** Loads Cloudflare Turnstile once, and only when a visitor opens the form. */
export function loadTurnstile() {
  turnstile ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TURNSTILE;
    script.onload = () => resolve(window.turnstile);
    script.onerror = () => {
      turnstile = undefined; // so that the next try loads it again
      script.remove();
      reject(new Error('Turnstile did not load'));
    };
    document.head.append(script);
  });
  return turnstile;
}
