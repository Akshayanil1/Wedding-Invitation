# Calvin & Pooja — Wedding Invitation

A mobile-first, animated, fully static wedding e-invitation built with
**Next.js (App Router, TypeScript, `src/` dir) + Tailwind CSS + GSAP**
(ScrollTrigger + `@gsap/react`). No backend — RSVP is a prefilled WhatsApp
link (optionally backed by a free Google Sheet guest list — see
[RSVP-SETUP.md](RSVP-SETUP.md)); the map is a Google Maps link.

## Run locally

```bash
npm install     # only needed on a fresh clone
npm run dev     # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Edit ALL the details — one file

**Everything editable lives in a single file: `src/config/invite.ts`.**
Names, couple display, hashtag, wedding date + label, events, venue, RSVP
number/message/deadline, music path, and gallery image paths.

All placeholder values are marked with `// TODO: replace with real details`.
Search for `TODO` in that file before you share the invitation. No other file
should need to change for content edits.

## Add photos

Drop image files into `public/images/` (e.g. `gallery-1.jpg`) and update the
`gallery` array in `src/config/invite.ts` with the matching paths
(`/images/gallery-1.jpg`). The site is built to degrade gracefully when an
image is missing, so placeholders render without breaking the page.

## Add music

Drop a royalty-free background track into `public/audio/` as `bgm.mp3`
(see `public/audio/README.txt`). The path is set via `music.src` in
`src/config/invite.ts`. Keep the file royalty-free / properly licensed.

## RSVP guest list (optional)

By default the RSVP form opens a prefilled WhatsApp message. To also collect
replies into a **Google Sheet** guest list (free, no backend), follow the
5-minute guide in [RSVP-SETUP.md](RSVP-SETUP.md): paste
[`google-apps-script/rsvp.gs`](google-apps-script/rsvp.gs) into the sheet's
Apps Script editor, deploy it as a web app, and paste the `/exec` URL into
`rsvp.sheetEndpoint` in `src/config/invite.ts`. Until that URL is set — or
if the web app is ever unreachable — the form gracefully falls back to
WhatsApp.

## Deploy to Vercel (free tier)

**Option A — git import (recommended):**
1. Push this folder to a GitHub repo: `git init`, commit, `git push`.
2. At https://vercel.com/new, import the repo. Vercel auto-detects Next.js.
3. Deploy. No env vars are required.

**Option B — CLI:**
```bash
npx vercel          # from this directory; follow the prompts
```

The app is fully static; no serverless functions or environment variables are
needed.

## Project layout

- `src/config/invite.ts` — single source of truth for all editable details
- `src/app/` — Next.js App Router (root layout + home page)
- `src/components/sections/` — home for future section components
- `google-apps-script/rsvp.gs` — optional Google Sheet RSVP web app (see `RSVP-SETUP.md`)
- `public/audio/` — background music drop-in (`bgm.mp3`)
- `public/images/` — gallery images
