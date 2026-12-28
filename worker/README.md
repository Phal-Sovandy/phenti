# Suggestions backend

A small Cloudflare Worker that takes suggestions from the map and stores them in a D1 database. Only someone who is
logged in to your Cloudflare account can read them. The free plan is enough.

## Try it on your computer

No account needed. Run `npm run dev` in the main folder, and in a second terminal:

```bash
cd worker
npm install
npm run dev
```

To see what was stored: `npx wrangler d1 execute phenti --local --command "SELECT * FROM suggestions"`.

## Put it online

1. Make a free account at [dash.cloudflare.com](https://dash.cloudflare.com), then run `npx wrangler login`.
2. Run `npx wrangler d1 create phenti` and copy the `database_id` into `wrangler.jsonc`.
3. Run `npm run setup` to make the table.
4. In the Cloudflare dashboard, open Turnstile and add a widget for `phenti.vercel.app`. It gives you a site key
   and a secret key.
5. Run `npm run deploy`. It prints the address of the Worker.
6. Run `npx wrangler secret put TURNSTILE_SECRET` and paste the **secret key**. Never put it in a file.
7. Put the address and the **site key** in `src/data/suggestions.js`, then publish the site.

The form stays hidden on the published site until step 7.

## Get a Telegram message for each suggestion

1. In Telegram, open [@BotFather](https://t.me/BotFather), send `/newbot` and follow the steps. It gives you a token.
2. Run `npm run telegram` and paste the token. Then open the link it shows and press **Start**.

The token is a password for the bot: keep it out of files and chats. To stop the messages, run
`npx wrangler secret delete TELEGRAM_BOT_TOKEN`. Suggestions are always stored, even when Telegram is down.

If your database is from before the New place fields, add them once:
`npx wrangler d1 execute phenti --remote --command "ALTER TABLE suggestions ADD COLUMN new_place TEXT; ALTER TABLE suggestions ADD COLUMN province TEXT; ALTER TABLE suggestions ADD COLUMN location TEXT"`

## Read and delete suggestions

```bash
npm run read
npx wrangler d1 execute phenti --remote --command "DELETE FROM suggestions WHERE id = 12"
```

## What protects it

- Only the sites in `ALLOWED_ORIGINS` are answered
- Turnstile checks that the sender is human
- 3 suggestions a minute from one address (or one IPv6 network), and 300 a day in total
- What visitors write is checked, cleaned of control characters, and given to SQL only as bound values
- Requests over 16 kB are refused before they are read to the end
- Cloudflare filters large attacks. If one still uses up the free daily requests, the form stops until the next day
  and the map keeps working
- Visitors' addresses are used for these checks and never stored
