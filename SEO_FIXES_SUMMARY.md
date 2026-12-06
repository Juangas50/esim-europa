# SEO FIXES SUMMARY — RUTA34 Telecom (esimruta34.com)

**Last updated:** 2026-12-06
**Status:** 2 fixes in open PRs (not yet merged), 1 critical risk documented but not
fixed, most of the audit backlog still open.

> This file replaces a previous version (dated "June 6, 2026") that claimed
> "✅ All fixes applied and verified" and "FINAL STATUS: ALL SEO ISSUES RESOLVED,
> PRODUCTION READY, NO CRITICAL ISSUES REMAINING". That was not an accurate
> description of the code as found on 2026-12-06 — see `SEO_AUDIT_CHECKLIST.md`
> for the full list of what was actually still broken when this was rewritten,
> with evidence. This file now only lists fixes that have a PR link and a
> recorded test result; nothing here is asserted without that.

---

## Fixes applied in this round (2026-12-06)

### 1. Checkout loads the wrong plan — `src/components/landing/Benefits.tsx`
**PR:** [#33](https://github.com/Juangas50/esim-europa/pull/33) — open, CI green, not merged.

The home's secondary "Elige tu plan" quick-select grid built its checkout link from
`plan.slug` (e.g. `europa-plus`, generated server-side as `slugify(plan.name)`), but
the checkout only ever matches by `plan.id` (a Supabase UUID) — both client-side
(`StepPlan.tsx`) and server-side (`plans-server.ts`, `.eq("id", id)`). The slug never
matched, so the checkout silently fell back to its default (cheapest) plan regardless
of what the customer clicked — reproduced on the live site before this fix. Also fixed
a hardcoded `/es/compra` href that broke the flow when on `/pt`.

**What was run:**
- `tsc --noEmit`: clean
- `npm run lint`: no new issues (same pre-existing warning count as baseline)
- `npm run build`: succeeded
- Functional QA via a local server + headless Chromium: 20/20 PASS across both plan
  blocks on the homepage, both locales (`es`/`pt`) — card price shown == price loaded
  at checkout in every case.
- **Not verified:** against production Supabase data (real UUIDs/prices). No Supabase
  credentials or network access to the production site were available in the
  environment this was built in.

### 2. Homepage had 3 duplicate `<h1>` tags — `src/components/landing/Hero.tsx`
**PR:** [#28](https://github.com/Juangas50/esim-europa/pull/28) — open, CI green, not merged.

The desktop and tablet responsive variants rendered the exact same headline text as
the mobile variant, each in its own `<h1>`. CSS (`hidden`/`flex` by breakpoint) only
hides two of them visually — all three existed in the raw HTML. Desktop and tablet
were demoted to `<h2>`; the mobile one stays as the page's single `<h1>` (the
breakpoint with the most GSC impressions for this site).

**What was run:**
- `tsc --noEmit`, `npm run lint`, `npm run build`: clean, no new issues.
- Verified against real rendered HTML from a local `next dev` server: exactly one
  `<h1>` on the page, correct text.
- **Known limitation, not resolved by this fix:** because the three blocks are
  mutually exclusive via `display:none`, whichever one is marked `<h1>` only exists
  in the accessibility tree for its own breakpoint — the other two breakpoints have
  no `<h1>` exposed to assistive tech at that moment. A full fix would mean sharing one
  heading element across the responsive variants instead of three separate ones; that
  is a larger change and was out of scope for this pass.

### 3. Homepage title/meta description — `src/app/[locale]/page.tsx` (`es` locale only)
**PR:** [#28](https://github.com/Juangas50/esim-europa/pull/28) — open, CI green, not merged.

- Title: was ~87 characters (truncated by Google); shortened to 56.
- Description: rewritten to 142 characters and to actually describe the page content.
- `pt` locale, `keywords`, and Open Graph (`ogTitle`/`ogDescription`) were **not**
  touched — out of the scope that was requested for this pass, and the same length/
  relevance issues may still apply there.

---

## 🔴 Found, documented, NOT fixed — needs a business decision

**Silent fallback to stale hardcoded prices if Supabase is unavailable**
(`src/lib/plans-server.ts`). Traced end-to-end: during a Supabase outage, both the
plan listing (`getPlans()`) and the single-plan lookup used by the real payment
endpoint (`getPlanById()`, called from `POST /api/checkout`) fall back to a hardcoded
plan list with old prices, and that fallback price is what gets charged via Stripe
(`unit_amount` is set directly from it), with `tariff_id: null` written to the order.
Not fixed, because the right behavior here is a business call (block sales during an
outage vs. accept the pricing risk to keep selling), not a unilateral code change.
Full trace and reproduction steps are in the conversation history / `SEO_AUDIT_CHECKLIST.md`.

---

## Everything else from the original audit

Still open — see `SEO_AUDIT_CHECKLIST.md` for the full list with evidence: indexing
(5/23 pages), hreflang (3 conflicting sources), missing canonicals on several page
types, the sitemap URL submitted to GSC, `/pt/*` content mostly in Spanish,
`/es/destinos/espana` thin/stale content, structured-data warnings, duplicate titles
on `/help/*`, 0 external backlinks, mobile LCP (lab-only data), and the CRO issues
found alongside the SEO audit (guarantee copy contradicting the real terms,
unverifiable "100K+ travelers" / "5.0" claims, "24/7" vs. real support hours).

None of those have been touched yet.
