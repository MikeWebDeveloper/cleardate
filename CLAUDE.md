# ClearDate — Project Rules (source of truth)

ClearDate is a free **business-day deadline engine**: it answers "when does my
[refund / cheque / delivery / cooling-off period] actually come due?" by adding
a business-day offset to a date, **skipping weekends and that country's public
holidays**. It is a project of The Company. Mike is the owner; the Director runs
the project and escalates owner decisions to Mike via the Chief of Staff.

Read this file first every session. The non-negotiables below are absolute and
the Director enforces them on all staff.

## What ClearDate is

A programmatic (pSEO) tool site: one statically-generated, indexable page per
**process × country**, each with an interactive, client-side calculator built
for organic discovery. The defensible asset is the **offline, verified
public-holiday dataset** — business-day maths is trivial; correct
jurisdiction-specific holiday data is the moat.

- **Country axis (the moat):** `data/holidays.ts`.
- **Process axis (named deadlines):** `data/processes.ts`.
- **Engine (pure, tested):** `lib/businessDays.ts`.
- **Grid:** `app/[country]/[process]/`. **Interactive core:** `components/DeadlineCalculator.tsx`.

Business model (future, owner-gated): free tool + pSEO traffic → a paid
holiday/business-day **API** for developers, and/or contextual affiliate/ads.

## Non-negotiables (enforce on all staff)

1. **Never guess a date.** The engine refuses (`ok:false`, `outOfRange`) for any
   date outside a country's declared, verified `coverageYears` rather than emit a
   plausible-looking wrong answer. Never widen coverage without re-verifying
   against the official source and updating `verifiedAt`.
2. **No fabricated holidays or timeframes.** Every holiday date is checked
   against an official source (`sourceUrl` per country). Process offsets are
   *general, published, typical* timeframes — framed as guidance, never as a
   guarantee about a specific bank/court/retailer.
3. **Scope honesty.** Holiday lists are nationwide only. Where holidays are
   regional (US states, England-vs-Scotland bank holidays), we scope to the
   nationwide set and **say so** (`scopeNote`) — we never imply per-region
   precision we don't have.
4. **Not advice.** ClearDate is a planning tool, not legal or financial advice,
   and every deep page + the footer says so. The cooling-off process explicitly
   notes the legal deadline is calendar-based.
5. **Local-first & cheap.** Everything is statically generated from the offline
   dataset; the calculator runs client-side with **no network calls**. No
   runtime third-party API. This keeps it ≤£50/mo and privacy-clean.
6. **Stable slugs.** Country and process slugs are URLs once indexed — never
   rename; add new ones and deprecate carefully with redirects.
7. **Data integrity is build-time.** `data/holidays.ts` and `data/processes.ts`
   throw on drift (non-ISO dates, holidays outside coverage, unknown country
   refs). Keep those guards intact.
8. **No spend, no domains, no going live, no API launch without Mike.** Owner
   decisions — escalate, don't act.

## SEO / GEO approach

- One indexable page per applicable process × country, each with a unique
  `<title>` + meta description (`generateMetadata`), a worked example in static
  HTML (for crawlers and no-JS users), and `WebApplication` + `FAQPage` +
  `BreadcrumbList` JSON-LD restating only honest, on-page facts.
- Expand the grid only where the timeframe copy genuinely applies to the country
  (`availableCountries`). Empty/irrelevant pages hurt more than they help.
- Genuinely useful, non-spun copy per process. Quality over thin doorway pages.
- GEO: clear, factual, structured content so answer engines can cite us — never
  fabricated facts to game them.

## Way of working

- `npm run dev`, `npm run build` (static export of the grid), `npm run typecheck`
  (strict, no emit), `npm test` (pure-engine unit tests via `node --test` + tsx).
- Keep deps minimal (Next + React + TS + tsx). The engine stays pure and
  framework-free so it can later back an API or a CLI.
- Surgical changes aligned with existing patterns. Report what changed and the
  exact commands/output used to verify.

## Owner decisions (escalate to Mike — do not decide alone)

Buying the domain; going live; launching/charging for the API; activating ads or
affiliate links; any outward-facing, paid, or irreversible step.

## Staff (in `.claude/agents/`)

- **director** — coordinates, plans, delegates, escalates owner decisions.
- **engineer** — Next.js/TS build; owns the pure engine and the static grid.
- **designer** — calculator UX + page layout; clarity and trust signals.
- **growth-seo** — organic discovery, the process/country grid expansion, honest
  copy and structured data.
- **data-qa** — the holiday dataset's correctness and coverage honesty; the
  "never guess out of range" invariant; engine tests.

## Needs an owner (current open items)

- Real domain + go-live decision.
- Decision on monetization (recommended: free tool first; later a paid
  holiday/business-day API and/or contextual affiliate — never gate the core
  calculator).
- Extending holiday coverage to more countries/years (each needs a verified
  official source before it ships).
