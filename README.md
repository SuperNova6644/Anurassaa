# Anurassaa

Clean-label plant protein landing experience built with Next.js 16, React 19, Framer Motion, Lenis, and MongoDB/Mongoose (with an in-memory fallback when `MONGODB_URI` is unset).

## Project Structure

```text
src/
├── app/
│   ├── api/sample-request/route.ts   # POST/GET sample request endpoint
│   ├── globals.css                   # All design tokens, section & responsive styles
│   ├── layout.tsx                    # Root layout, metadata, Cormorant Garamond font
│   └── page.tsx                      # Entry page rendering <AnurassaFlow />
├── components/
│   ├── AnurassaFlow/                 # Lenis smooth scroll, hero-to-band bridge, eclipse reveal
│   ├── FactBand/                     # Continuous marquee & memoized 3D flip cards
│   ├── HeaderAndHero/                # Fixed auto-hide nav, audio toggle, wordmark, sample modal
│   └── NextStorySection/             # Mill collage, pillars, StandsGallery easel, ConnectFormCard
├── lib/
│   ├── db.ts                         # Cached Mongoose connection helper
│   └── site.ts                       # Single-source-of-truth contact & social constants
├── models/
│   ├── SampleRequest.ts              # Mongoose schema
│   └── schema.mongodb.js             # Reference mongosh validator script
└── types/
    └── index.ts                      # Shared TypeScript interfaces
```

## Commands

```bash
npm run dev       # Start dev server
npm run lint      # ESLint
npx tsc --noEmit  # Type-check
npm run build     # Production build
```

## Environment

Set in `.env.local` (all optional for local preview):

- `MONGODB_URI` — persist sample requests to MongoDB (otherwise stored in memory).
- `RESEND_API_KEY` — send every form submission via email to `SITE_CONTACT.email` (`manyadkadiwala@gmail.com`).
- `RESEND_FROM_EMAIL` — optional verified sender address (defaults to `Anurassaa <onboarding@resend.dev>`).
