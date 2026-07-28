# Great Lakes Seedline Website

Rebuild of [glseedline.com](https://glseedline.com/) as a Next.js site, branded
to match the Faith Baptist Church of Chelsea website (the "Church website"
project on this machine) — Seedline is a ministry of the church, and the two
sites share one design system.

## Stack

Same as the church site: Next.js 16 (App Router) · React 19 · Tailwind CSS v4
· TypeScript. Fonts: Inter (body), Anton (display headings), Playfair Display
(Scripture accent). All pages are statically prerendered.

## Structure

- `app/` — pages: Home, About, Involvement, FAQ, Contact (+ 404)
- `components/` — Header, Footer, PageHero, ScrollReveal (shared patterns from
  the church site)
- `content/site.json` — all contact info, hours, and links in one place
- `public/images/` — `logo.png` (transparent) and `logo-light.png` (slate gray
  recolored white, for the navy header). `glsl-logo*.png` are the same files
  under their original names.

## Develop

```bash
npm run dev
```

## Deploy

`npm run build` produces a fully static site — deploys anywhere (Vercel
recommended, same as the church site). When pointing glseedline.com at it,
set `NEXT_PUBLIC_SITE_URL=https://glseedline.com` (or rely on the default in
`app/layout.tsx`).
