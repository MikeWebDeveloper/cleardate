# ClearDate — Project Rules (source of truth)

ClearDate is a free, **answer-first holiday checker**: it answers **"is it a
public / bank / court / government holiday today?"** by country, state and
institution, server-rendering a verified, sourced, dated calendar fact. It is a
project of The Company. Mike is the owner; the Director runs the project and
escalates owner decisions to Mike via the Chief of Staff.

> Pivoted 2026-06-24 from a business-day deadline calculator to "Is It a Holiday?"
> (owner-approved). Spec: `research/venture-deep-dives/holiday-checker-pivot-spec.md`.
> The pure business-day engine survives as an internal/utility + future-API core.

Read this file first every session. The non-negotiables below are absolute and
the Director enforces them on all staff.

## What ClearDate is

A programmatic (pSEO/AEO) answer site: one statically-generated, indexable page
per **scope**, each leading with a server-rendered HTML answer built for organic
discovery AND answer-engine citation. The defensible asset is the **offline,
verified, sub-national + institution-aware holiday dataset** — holiday facts are
trivial to compute but hard to source correctly at the institution level, which
is where Google answers unreliably.

- **The dataset (the moat):** `data/holidays.ts` — a three-level hierarchy of
  `Scope` records (country → subdivision → institution), each with its own
  `holidays` map, `sourceUrl`, `verifiedAt`, `scopeNote`, `coverageYears`.
- **Lookup engine (pure, tested):** `lib/holidayLookup.ts` (`isHolidayOn`,
  `nextHolidayOnOrAfter`, `holidaysInYear`). **Business-day engine** (kept, for
  the future API): `lib/businessDays.ts`.
- **Answer builder:** `lib/answer.ts` — the single canonical answer STRING the
  page renders and the QAPage JSON-LD restates verbatim.
- **Routes:** `app/[country]`, `app/[country]/[subdivision]`,
  `app/[country]/[subdivision]/[institution]`. **UI:** `components/ScopePage.tsx`,
  `AnswerCard.tsx`, `HolidayTable.tsx`, `DateChecker.tsx` (demoted optional tool),
  `TodayUpgrade.tsx` (client "today" progressive enhancement).

Business model (future, owner-gated): free answer site + pSEO/AEO traffic →
display ads, and a freemium holiday/business-day **API** whose paid wedge is
sub-national + institution accuracy + business-day arithmetic + SLA. Not wired.

## Non-negotiables (enforce on all staff)

1. **Never guess a date.** The engine refuses (`outOfRange`) for any date outside
   a scope's declared, verified `coverageYears` rather than emit a plausible-looking
   wrong answer. Never widen coverage without re-verifying against the official
   source and updating `verifiedAt`.
2. **No fabricated holidays or institution closures.** Every holiday date is checked
   against an official source (`sourceUrl` per scope). If we can't source whether
   an institution closes on a day, we don't assert it — we scope down and say so.
3. **Scope honesty, institution-aware.** Each scope's `scopeNote` states exactly
   what it includes and excludes (e.g. "California state-court holidays; individual
   superior courts may close on additional local days — check your court"). A
   bank holiday ≠ a court holiday ≠ a state-office holiday — never collapse them.
4. **Answer-first, in the HTML.** The flagship fact (Yes/No + date-it's-true-for +
   reason + next occurrence + dated source) is server-rendered plain HTML, never
   only in JS. The answer always carries the date it is true for — never an undated
   "today". The date-checker and any calculator are demoted, optional tools.
5. **Calendar facts, not advice.** ClearDate asserts only verifiable calendar
   facts. This is what exits YMYL. The footer + each page says so.
6. **Stable slugs.** Scope slugs and URL segments are URLs once indexed — never
   rename; add new ones and deprecate carefully with redirects.
7. **Data integrity is build-time.** `data/holidays.ts` throws on drift (non-ISO
   dates, holidays outside coverage, unknown institution, malformed ISO-3166-2,
   source/institution incoherence, empty datasets). Keep those guards intact and
   extend them as the dataset grows.
8. **No spend, no domains, no going live, no API launch without Mike.** Owner
   decisions — escalate, don't act.

## SEO / GEO / AEO approach

- One indexable, server-rendered answer page per scope, each with a unique
  `<title>` + meta description (`generateMetadata`), the answer in static HTML
  (for crawlers and no-JS users), and **QAPage + Dataset + BreadcrumbList** JSON-LD
  restating only honest, on-page facts.
- `generateStaticParams` enumerates ONLY scopes with verified data
  (`dynamicParams = false`). No empty institution pages — render an institution
  only where its calendar is sourced + verified.
- The defensible traffic is the **sub-national / institutional long-tail** (where
  AI Overviews are unreliable), not the AI-eaten head term.
- GEO/AEO: the citable fact is in the HTML so answer engines quote us; never
  fabricated facts to game them.

## Freshness ("today" handling)

- Each page server-renders its answer "as of" `BUILD_TODAY` (a real, dated fact).
  A client script (`TodayUpgrade`) appends a live note if the visitor loads on a
  LATER day — progressive enhancement, never the source of truth, never a guess.
- Intended steady state: a daily rebuild bumps `BUILD_TODAY` so the crawler always
  sees a current dated answer. (Daily-rebuild cron + per-scope diff agent = the
  maintainability probe; not yet wired — see the board.)
- Freshness signals (`dateModified`, sitemap `lastModified`) are anchored to real
  `verifiedAt` (`LATEST_VERIFIED_AT`), never the build clock.

## Way of working

- `npm run dev`, `npm run build` (static export), `npm run typecheck` (strict, no
  emit), `npm test` (pure-engine + lookup + answer + hierarchy unit tests via
  `node --test` + tsx). Keep all green before deploy; test on a Vercel PREVIEW
  before any promote; run the Playwright mobile+desktop screenshot check on new
  pages before promoting.
- Keep deps minimal (Next + React + TS + tsx). The engines stay pure and
  framework-free so they can later back an API or a CLI.
- Surgical changes aligned with existing patterns. Report what changed and the
  exact commands/output used to verify.

## Owner decisions (escalate to Mike — do not decide alone)

Buying the domain; going live; launching/charging for the API; activating ads or
affiliate links; fanning out to more states/countries; any outward-facing, paid,
or irreversible step. Build-step-1 (California) is a maintainability probe, not a
launch.

## Staff (in `.claude/agents/`)

- **director** — coordinates, plans, delegates, escalates owner decisions.
- **engineer** — Next.js/TS build; owns the pure engines and the static grid.
- **designer** — answer-card UX + page layout; clarity and trust signals.
- **growth-seo** — organic discovery, the scope grid expansion, honest copy and
  structured data; owns the new query surface.
- **data-qa** — the holiday dataset's correctness and coverage honesty; the
  "never guess / never fabricate an institution closure" invariant; engine tests.

## Needs an owner (current open items)

- Real domain + go-live decision (a domain is what makes it rank — currently on
  the cleardate.vercel.app placeholder only).
- Daily-rebuild + per-scope freshness-diff agent (the maintainability probe).
- Whether California (build-step-1) passes → fan out to more states/countries.
- Monetization (recommended: free answer site + display ads first; later a paid
  holiday/business-day API — never gate the core answer).
- Extending coverage to more scopes/years (each needs a verified official source
  before it ships).
