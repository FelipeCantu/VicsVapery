# Saltglass Pool & Spa

> A design study: the original pool-service design carried under a made-up name. It is not a real business.

Website for Saltglass Pool & Spa, an owner-operated pool service run by Marco Reyes (772-555-0177):
maintenance, cleaning, repair and spa care. Next.js App Router + TypeScript, plain CSS tokens, GSAP + Lenis.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

- All business facts and copy: `src/data/site.ts`. Anything with `placeholder: true` (service area, email,
  hours, license, insurance, pricing, years in business, Facebook link) shows as "coming soon" until filled in.
- Free quote form: `src/components/QuoteForm.tsx`, API `src/app/api/quote/route.ts`, rules `src/lib/quote.ts`.
  Online sending turns on when `RESEND_API_KEY` and `QUOTE_TO_EMAIL` are set (see `.env.example`), then redeploy.
  Until then the form writes a text message to Marco for the visitor to send, and the API answers 503 `not_configured`.
- Home opening, film, wave and travelling drop: see "One drop" in `DESIGN.md`. `/?intro` replays the opening. The 404 water is `src/components/PoolWater.tsx`.
- Logo: `src/components/Wordmark.tsx` is a typeset stand-in. Replace it when the real logo file is available.
- Photos: free-license Wikimedia Commons stand-ins in `public/photos`, credited in `public/credits.json` and on `/about#colophon`.
- Design notes: `DESIGN.md`.
