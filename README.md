# Unicorn Brain landing page

One brain for every agent on your team. A single page built with Next.js, React and Tailwind.

```bash
pnpm install
pnpm dev        # http://localhost:3100
pnpm build
```

## Waitlist

The form saves addresses to a Supabase table.

1. Run [`supabase/waitlist.sql`](supabase/waitlist.sql) in the project's SQL editor.
2. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (see [`.env.example`](.env.example)) where the site is hosted. The key stays on the server.

With neither set, `pnpm dev` writes addresses to `.data/waitlist.jsonl`. A production build shows an error instead of losing an address.

## Product scenes

Each animation is in [`components/scenes`](components/scenes), drawn in HTML and SVG. `useScene` plays one as a loop of timed steps, stops it when it is off screen, and shows a single finished frame to people who ask for less motion.

The pixel skies behind the scenes and the unicorn at the end of the page are small pictures in [`public/scenes`](public/scenes). [`scripts/landscapes.mjs`](scripts/landscapes.mjs) draws them, in flat colours only:

```bash
node scripts/landscapes.mjs
```

## Type

[Aspekta](https://github.com/ivodolenc/aspekta) for headings, under the [SIL Open Font License](app/fonts/aspekta-OFL.txt), and [Geist](https://vercel.com/font) for everything else.
