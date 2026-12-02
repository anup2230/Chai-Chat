<img src="assets/icon.svg" width="64" height="64" alt="">

# /desi-dating

**ChaiChat**: fill out your details, we'll create your biodata, and invite you to events.

Created in [T3 Code](https://t3.codes).

## How it works

1. A visitor fills out a six-step form at `/create`.
2. Claude writes "About me" and "Looking for". All facts are copied as typed.
3. A Google Doc is created in your Drive, readable by anyone with the link, and
   emailed to the applicant (editable) and an optional parent (read-only).
4. The applicant is added to your Luma contacts with tags: `ChaiChat`, `Woman`/`Man`,
   `Age 25-29`, `City: Dallas`.
5. You invite people from Luma by tag. Events appear at `/events`.

There are no accounts and no database. Google Drive and Luma hold the records.

## Try it locally

Needs Node 22+ and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev            # http://localhost:3000
```

With no credentials the site runs in **demo mode**: the form
produces a downloadable Word file from your own answers. No AI, Google, email or
Luma is used. A production build without credentials shows "Opening soon" instead.

## Connect the real services

Put these in `.env.local` (or your host's settings). The form goes live once the
Anthropic, Google and Luma values are all present.

### 1. Claude

Create an API key at <https://console.anthropic.com> and set `ANTHROPIC_API_KEY`.
The model is `claude-opus-5-5`, set in `src/lib/biodata/prose.ts`.

### 2. Google Docs

1. In Google Cloud Console, create a project and enable the **Google Drive API**.
2. Configure the OAuth consent screen, add the scope `.../auth/drive.file`, and
   **publish the app**. While it is in *Testing*, the connection expires after 7 days.
3. Create an OAuth client of type **Desktop app**. Set `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET`.
4. Run `pnpm google:connect`, open the printed link and sign in with the account that
   should own the biodatas. It saves `GOOGLE_REFRESH_TOKEN` and
   `GOOGLE_DRIVE_FOLDER_ID` to `.env.local`.

### 3. Luma

The API needs **Luma Plus**.

1. Create a key at `luma.com/calendar/manage/api-keys` and set `LUMA_API_KEY`.
2. Optionally set `LUMA_CALENDAR_URL` and `LUMA_MEMBERSHIP_URL`.
3. For membership: on a team calendar, add a **one-time $29** membership tier. The
   price shown on the site is in `src/lib/site.ts`; keep the two the same.

The recurring lineup (name, price, schedule, ages) is in `src/lib/events/series.ts` and
shows even without Luma. If a Mix & Mingle moves off the first Friday, add it to
`MOVED` there. To put a Register button on the next Mix & Mingle, add its date, venue,
link and event ID to `LISTINGS`. The calendar on the events page comes from
`lumaCalendarId` in `src/lib/site.ts` and needs no API key. Keep the prices the same as the Luma tickets.

When you create an event:

- Keep its visibility **public**, or it won't appear on the site.
- Add a tag or title such as `Ages 26-34` to show the age range.
- For members-only events, restrict the **ticket** to members in Luma and add the tag
  `Members` so the site shows the badge. The tag alone restricts nothing.
- "Invited first" is manual: send members their invites before everyone else.
- Refunds are manual: refund the fee to any member with no invite after 90 days.

### 4. Before launch

- Set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` (free, from Cloudflare). Each
  submission costs money and sends email, so don't launch without the bot check.
- Set `CONTACT_EMAIL`, then rebuild. It appears on the Privacy and Terms pages.
- Have the Privacy and Terms pages reviewed.

## Cloudflare

The public preview is at <https://biodate.devchandra.workers.dev> (the Worker keeps its
first name, `biodate`, so the shared link doesn't change). It has no keys, so
the form shows "Opening soon", and search engines are asked not to list it.

```bash
pnpm exec wrangler login   # once
pnpm cf:preview            # try the Cloudflare build locally
pnpm cf:deploy             # publish
```

**Keys on Cloudflare:** the build copies values from local `.env` files into the
uploaded code. Keep keys out of those files when deploying (or move `.env.local`
aside), and add each one as a secret instead:

```bash
pnpm exec wrangler secret put ANTHROPIC_API_KEY
```

Adding the Claude, Google and Luma secrets opens the form to the public at once, so
add the two Turnstile secrets first. `CONTACT_EMAIL` and `NOINDEX` are read at build
time: at launch, run `NOINDEX=false CONTACT_EMAIL=you@example.com pnpm cf:deploy`.

The Workers Free plan allows little CPU time per request. If pages start failing with
error 1102, move to the paid Workers plan.

## Running it elsewhere

Any Node host also works: set the variables, then `pnpm build && pnpm start`. A
submission can take up to a minute. The built-in rate limit is per server instance and trusts the
host's `x-forwarded-for` header.

If the log shows `ACTION NEEDED`, a biodata was created but its owner was not added to
Luma. Open that document, find who it is shared with, and add them by hand.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test                    # unit and pipeline tests
pnpm build && pnpm test:e2e  # browser tests against stand-in services
```

The first browser test run needs `pnpm exec playwright install chromium`.

## Where things live

| Path | Contents |
| --- | --- |
| `src/lib/site.ts` | Name, tagline, membership price |
| `src/lib/profile/fields.ts` | Form questions (drives the form and validation) |
| `src/lib/biodata/` | AI writing, document layout, Google Drive, Luma contacts |
| `src/lib/events/` | Recurring lineup and Luma event listing |
| `public/photos/` | Site photos; replace with your own, same file names |

The earlier version with accounts, a database and an in-app builder is on the
`archive/v1-accounts-builder` branch.
