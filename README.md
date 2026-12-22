# Great Lakes Seedline Website

Rebuild of [glseedline.com](https://glseedline.com/) as a Next.js site, branded
to match the Faith Baptist Church of Chelsea website (the "Church website"
project on this machine) — Seedline is a ministry of the church, and the two
sites share one design system.

## Stack

Same as the church site: Next.js 16 (App Router) · React 19 · Tailwind CSS v4
· TypeScript. Fonts: Inter (body), Anton (display headings), Playfair Display
(Scripture accent). Pages are statically prerendered; the assembly tracker
(below) adds a small Postgres database.

## Structure

- `app/` — pages: Home, About, Involvement, Progress, FAQ, Contact (+ 404),
  and the team-only `/log`
- `components/` — Header, Footer, PageHero, ScrollReveal (shared patterns from
  the church site)
- `content/site.json` — all contact info, hours, and links in one place
- `public/images/` — `logo.png` (transparent) and `logo-light.png` (slate gray
  recolored white, for the navy header). `glsl-logo*.png` are the same files
  under their original names.

## Assembly tracker

Tracks John & Romans booklets assembled against the year's goal.

- **`/progress`** (public) — the total, goal bar, state map, by-language and
  month-by-month charts. Totals only: no church names, notes, or who logged it.
- **`/log`** (team) — log, edit, and delete assembly events, and set the year
  and goal. One shared password. Also drives the strip on the homepage.
- **Data** — Neon Postgres database `glsl-tracker`, owned by the church's
  Vercel team and connected to this project (Vercel → Storage). Tables are in
  `db/schema.sql`; `node --env-file=.env.local scripts/migrate.mjs` creates
  them on a fresh database.
- **Team password** — the `TRACKER_PASSWORD` environment variable in the Vercel
  project. To change it, edit it there and redeploy; everyone is signed out
  and signs back in with the new one.
- **Code** — `lib/tracker.ts` (the math), `lib/tracker-db.ts` (database),
  `lib/tracker-auth.ts` (sign-in), `components/TrackerCharts.tsx` (charts),
  `app/log/actions.ts` (saving).

Run `vercel env pull` to get the database connection and password for local
development.

## Develop

```bash
npm run dev
```

## Deploy

Deployed on Vercel (same as the church site); the tracker needs the
`DATABASE_URL` and `TRACKER_PASSWORD` environment variables set there. When pointing glseedline.com at it,
set `NEXT_PUBLIC_SITE_URL=https://glseedline.com` (or rely on the default in
`app/layout.tsx`).
