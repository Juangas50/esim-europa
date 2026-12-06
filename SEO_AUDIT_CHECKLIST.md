# SEO AUDIT CHECKLIST — RUTA34 Telecom (esimruta34.com)

**Last updated:** 2026-12-06
**Status:** ⚠️ **NOT finished — most of the backlog is still open**

> This file replaces a previous version (dated "June 6, 2026", "Audited by: Claude AI")
> that claimed "ALL SEO ISSUES RESOLVED" / "PRODUCTION READY". That version was **not
> accurate**: as of 2026-12-06, independently verified issues (real Google Search
> Console data + direct code/HTML inspection) contradicted several of its "✅" items —
> for example, the homepage rendered **3 duplicate `<h1>` tags** at the time that
> checklist claimed "Heading hierarchy correct (H1 → H2 → H3)", and `<html lang="es">`
> was still served statically for `/pt/*` pages at the time it claimed that conflict
> was "fixed". Treat any future "done" claim in this repo as unverified until it cites
> the actual evidence (a command run, a rendered HTML snippet, a GSC screenshot/export,
> a merged PR) — not just an assertion.

---

## Evidence sources used for this checklist

- A real Google Search Console export covering `sc-domain:esimruta34.com` (last 3
  months as of 2026-09-28): 29 clicks / 225 impressions, 5 of 23 known URLs indexed,
  0 non-brand queries with recorded impressions, 0 external backlinks.
- Direct reads of the current source code in this repo.
- `next dev` + headless Chromium against the actual rendered HTML (not just source).
- `tsc --noEmit`, `npm run lint`, `npm run build` run against this repo.

No search-volume data, no CrUX/field Core Web Vitals, and no production Supabase data
were available when this was written — those gaps are called out explicitly below
rather than guessed at.

---

## ✅ Fixed and verified (merged or in open PR, with CI green)

| Item | Status | Evidence |
|---|---|---|
| Checkout loads the wrong plan when selected from the home's "Elige tu plan" quick-select grid (`Benefits.tsx`) | **Fix in [PR #33](https://github.com/Juangas50/esim-europa/pull/33), open, CI green — not yet merged** | Root cause traced to `href: plan.slug` (a human-readable slug) being sent to a checkout that matches only by `plan.id` (UUID). Fixed to use `plan.id`, matching the pattern already correct in `PlanCard.tsx`. Also fixed a hardcoded `/es/compra` href that ignored the `/pt` locale. QA: 20/20 PASS across both plan blocks, both locales, against a local server. |
| 3 duplicate `<h1>` on the homepage (`Hero.tsx`) | **Fix in [PR #28](https://github.com/Juangas50/esim-europa/pull/28), open, CI green — not yet merged** | Desktop and tablet responsive variants duplicated the exact text of the mobile `<h1>`. Desktop/tablet demoted to `<h2>`; mobile kept as the single `<h1>` (highest-impression breakpoint per GSC). Verified against real rendered HTML: exactly 1 `<h1>` after the fix. |
| Homepage title/meta description too long / not representative of content | **Fix in [PR #28](https://github.com/Juangas50/esim-europa/pull/28), open, CI green — not yet merged** | `es` locale title shortened to 56 chars (was ~87, truncated by Google), description rewritten to 142 chars and to match actual page content. `pt` locale **not touched** — same issue likely still present there, out of scope of what was asked. |

## 🔴 Known critical risk — found, documented, **not fixed** (pending a business decision)

| Item | Status | Detail |
|---|---|---|
| Silent fallback to hardcoded, stale plan prices if Supabase is unavailable | **Documented, not fixed** | `src/lib/plans-server.ts`: `getPlans()` and `getPlanById()` fall back to a hardcoded `PLANS` array (in `src/lib/plans.ts`) on *any* Supabase error, empty result, or thrown exception — with no environment guard and only a `console.warn`. Traced end-to-end: if this fires during an actual checkout, `POST /api/checkout` uses the fallback plan's `price_usd` to set the real Stripe `unit_amount`, and writes `tariff_id: null` to `b2c_orders` (the fallback IDs are not UUIDs). A customer could be charged a stale, hardcoded price during a Supabase outage, with no record linking the order to a real tariff. Needs a decision: fail the checkout safely when this happens (block the sale) vs. accept the pricing risk to keep selling during an outage. |

## ⚠️ Confirmed open issues — not started

These were identified from the real GSC data and direct code reads, and nothing has
been changed for them yet:

- **Indexing:** only 5 of 23 known URLs indexed. 8 URLs are "Discovered — currently not
  indexed" (destinos, compatibility, most of `/pt/*`), largely due to near-zero internal
  linking and 0 external backlinks.
- **Hreflang:** three different sources disagree — the sitemap (`sitemap.ts`) sets
  `x-default` to `/es` correctly for every route, but the per-page HTML `<link>` tags
  and an HTTP `Link` response header (source not yet located — not emitted by
  `sitemap.ts` or `src/proxy.ts`; still needs tracing) point elsewhere, including to a
  URL that itself redirects.
- **Canonicals:** missing on `/[locale]/destinos`, `/[locale]/destinos/*`,
  `/[locale]/compatibility`, `/[locale]/help` and its subpages, and their `/pt`
  equivalents. Only the homepage, `/sobre` and the legal pages have them.
- **Sitemap submitted to GSC:** the non-www URL (`https://esimruta34.com/sitemap.xml`),
  which 308-redirects to the www version — `robots.txt` itself correctly declares the
  www URL.
- **Portuguese (`/pt/*`) content:** mostly written in Spanish, not Portuguese, despite
  the `lang` attribute (once the hydration-timing issue above is also fixed) claiming
  `pt-BR`. Brazil is a stated priority market.
- **`/es/destinos/espana`:** thin content (~100 words) with stale, hardcoded prices and
  plan names ("Plan M: 270 GB", "Desde USD 4.99") that don't match the real plans shown
  on the homepage. Natural landing page for "eSIM España" searches, but not ready to
  rank as-is.
- **Structured data (`HomeSchemaOrg.tsx`):** GSC reports warnings on the Product/Offer
  schema — wrong `shippingDetails` type, missing `hasMerchantReturnPolicy`, `Offer.url`
  pointing at a `robots.txt`-blocked checkout URL.
- **Duplicate/generic titles** across `/help`, `/help/qr`, `/help/faq`,
  `/help/install/iphone`.
- **Mobile performance (lab only, not field data):** a local Lighthouse run measured
  LCP ≈ 4.8s on `/es` on mobile; no real-user Core Web Vitals data was available to
  confirm this at the time of the audit.
- **Zero external backlinks** recorded in GSC.
- **CRO issues** (separate from SEO, found during the same audit, not yet fixed):
  the homepage's "Garantía 30 días / dinero devuelto" claim contradicts the actual
  terms (`/es/terminos`: refund only within 24h, before installation); "100K+
  travelers" and a "5.0" rating shown on the homepage could not be verified against
  any internal data; "Soporte 24/7" contradicts "Lun–Sáb 8–21h" shown elsewhere.

## ❓ Not evaluated / no data available

- Search volume for any keyword (no external keyword-volume tool was available).
- Field/real-user Core Web Vitals (CrUX) — GSC reported insufficient data.
- Production Supabase data (plan IDs, prices, indexing of admin-managed pages) — no
  credentials or network access to `esimruta34.com` were available in the environment
  this audit was run from.

---

## How to keep this file honest going forward

Before marking anything "✅ done" here: link the PR/commit that did it, and state what
was actually run to confirm it (a command, a rendered-HTML check, a GSC export) rather
than asserting it. If something can't be verified from the current environment, write
that explicitly instead of marking it done.
