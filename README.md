<img src="assets/icon.svg" width="64" height="64" alt="">

# /desi-dating

**Saath** (working name): marriage biodata and gatherings for Hindu and Indian singles.

Created in [T3 Code](https://t3.codes).

## What it does

- **Google sign-in** (Better Auth).
- **Biodata builder**: six steps, live preview, photo, three designs, four colours.
- **PDF**: the browser's "Save as PDF" on a print-ready page.
- **Private share links**: off by default, contact details hidden unless turned on, revocable.
- **Events** from your Luma calendar, with Luma's in-page registration.
- **Account deletion** from the dashboard.

Stack: Next.js 16, React 19, Tailwind 4, Postgres, Drizzle.

## Run it locally

Needs Node 22+, pnpm and Docker.

```bash
pnpm install
cp .env.example .env.local   # set BETTER_AUTH_SECRET: openssl rand -base64 32
pnpm db:up                   # Postgres on 127.0.0.1:54329
pnpm db:migrate
pnpm dev                     # http://localhost:3000
```

Without Google credentials, set `DEV_LOGIN=true` to get a demo sign-in button.
It exists only under `next dev`; production builds ignore it. Do not expose a dev
server to the internet with it on.

Without a Luma key, local development shows events labelled **Sample**.
Production shows "Events are coming soon" instead.

## Connect Google sign-in

1. In Google Cloud Console, set up the OAuth consent screen (scopes: email, profile, openid).
2. Create an **OAuth client ID** of type *Web application*.
3. Add the redirect URI `http://localhost:3000/api/auth/callback/google`, plus the same
   path on your real domain.
4. Put the ID and secret in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
5. While the consent screen is in *Testing*, only listed test users can sign in.
   Publish it before launch.

## Connect Luma

The Luma API needs a **Luma Plus** subscription.

1. Create a key at `luma.com/calendar/manage/api-keys`.
2. Set `LUMA_API_KEY`, and optionally `LUMA_CALENDAR_URL` (your public calendar page).

Only events with **public** visibility are shown. Join links, host details and
non-public street addresses are never copied into the site. The list refreshes
about every five minutes.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test                    # unit tests
pnpm build && pnpm test:e2e  # browser tests; needs the database
```

The first browser test run needs `pnpm exec playwright install chromium`.
The browser tests create and delete a `demo@saath.local` account in the local database.

## Deploying

Any Node host with Postgres works. Set `DATABASE_URL`, `BETTER_AUTH_SECRET`,
`BETTER_AUTH_URL` (the public https origin), the Google pair and `LUMA_API_KEY`,
run `pnpm db:migrate` against that database, then `pnpm build && pnpm start`.
Leave `DEV_LOGIN` unset.

## Where things live

| Path | Contents |
| --- | --- |
| `src/lib/site.ts` | Name and tagline |
| `src/lib/biodata/fields.ts` | Biodata questions (drives the form and validation) |
| `src/components/biodata/sheet.tsx` | The three printed designs |
| `src/lib/events/` | Luma integration |
| `src/db/schema.ts` | Database tables |

## Not built yet

- Member directory, matching or messaging.
- Admin screens (events are managed in Luma).
- Terms of service, content moderation and member verification.
- Emails from the app (Luma sends event emails).

Photos are stored in Postgres to keep the first version to one service. Move them
to object storage if the database grows large.
