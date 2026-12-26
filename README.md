# Halfmoon Vapor

> A design study: the original shop design carried under a made-up name. It is not a real business.

Online store for Halfmoon Vapor (adults 21+). The business is online only: there is no physical shop, address or opening hours. Next.js App Router + TypeScript, products from Sanity (`9la5iz9r` / `production`, read-only).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

- Store facts (legal entity, license number, support email, support phone, reply time): `src/data/site.ts` (`placeholder: true` until filled).
- Shipping rules, restricted states, rates: `src/data/shipping.ts`.
- Ordering switch: `src/lib/ordering.ts` (`isOrderingEnabled()` is true only when the payment and age-verification env vars in `.env.example` are all set).
- Payment adapter: `src/lib/payments/authorize-net.ts`. Age verification adapter (stub, fails closed): `src/lib/age/agechecker.ts`. Checkout handler: `src/app/api/checkout/route.ts`.
- Policy pages are drafts for the owner and counsel to review.
- Sanity Studio lives in `vic-vapery/` (separate package).
- Design notes: `DESIGN.md`. Photo credits: `public/credits.json` and `/about#colophon`.
