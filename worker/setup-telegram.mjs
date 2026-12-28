// Connects a Telegram bot to the backend: "npm run telegram". The token goes only to Telegram and Cloudflare.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

const WAIT = 180_000;

const stop = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};

async function askHidden(question) {
  process.stdout.write(question);
  const silent = new Writable({ write: (chunk, encoding, done) => done() });
  const reader = createInterface({ input: process.stdin, output: silent, terminal: true });
  reader.on('SIGINT', () => stop('Stopped. Nothing was changed.'));
  const answer = await reader.question('');
  reader.close();
  console.log();
  return answer.trim();
}

const token = await askHidden('Paste the token from @BotFather and press Enter (it stays hidden): ');
if (!/^\d+:[\w-]{30,}$/.test(token)) stop('That does not look like a bot token. It looks like 123456789:ABC...');

async function telegram(method, body = {}) {
  let answer;
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    answer = await response.json();
  } catch {
    stop('Telegram could not be reached. Check your connection and try again.');
  }
  if (!answer.ok) stop(`Telegram refused: ${answer.description}`);
  return answer.result;
}

const bot = await telegram('getMe');
// Only the chat that sends this code is connected, so nobody else can receive the suggestions.
const code = randomBytes(12).toString('hex');
console.log(`Found @${bot.username}. Open this link and press Start:\n\n  https://t.me/${bot.username}?start=${code}\n\nWaiting…`);

let chat;
let offset = 0;
for (const end = Date.now() + WAIT; !chat && Date.now() < end; ) {
  const updates = await telegram('getUpdates', { offset, timeout: 10, allowed_updates: ['message'] });
  for (const { update_id, message } of updates) {
    offset = update_id + 1;
    if (message?.text === `/start ${code}`) chat = message.chat;
  }
}
if (!chat) stop('No message arrived in 3 minutes. Run the command again.');

console.log(`Connected to ${chat.first_name ?? chat.title ?? 'your chat'}. Saving in Cloudflare…`);
const { status } = spawnSync('npx', ['wrangler', 'secret', 'bulk'], {
  input: JSON.stringify({ TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: String(chat.id) }),
  stdio: ['pipe', 'inherit', 'inherit'],
});
if (status !== 0) stop('Cloudflare did not save it. Run "npx wrangler login" and try again.');

await telegram('sendMessage', { chat_id: chat.id, text: 'PhenTi is connected. New suggestions will arrive here.' });
console.log('\nDone. You should have a message in Telegram now.');
