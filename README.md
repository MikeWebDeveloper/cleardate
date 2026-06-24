# ClearDate

**Is it a holiday today?** A free, honest, answer-first holiday checker: it
answers *"is it a public / bank / court / government holiday today?"* by
**country, state and institution** — server-rendering a verified, sourced, dated
calendar fact (Yes/No + the reason + the next occurrence + the dated source),
and refusing to guess outside the years it actually holds.

> Pivoted 2026-06-24 from a business-day deadline calculator to "Is It a Holiday?"
> The pure business-day engine (`lib/businessDays.ts`) survives as a utility +
> future-API core. See `CLAUDE.md` for the current source of truth.

A project of [The Company](../../). Faceless, agent-built, organic-distribution,
≤£50/mo to run (fully static + a tiny client-side enhancement).

## Why it exists

Generic holiday lookups answer the head term ("is today a holiday") well enough
that AI Overviews eat the click. ClearDate owns the **sub-national, institution-
specific long-tail** — *"is it a bank holiday in California today?"*, *"…a court
holiday…"* — where Google answers unreliably, because a bank holiday is not a
court holiday is not a state-office holiday, and that divergence is hard to source.
The original business-day calculator answered the *named, high-intent* question
people
actually search, per country. The defensible asset is the **offline, verified
public-holiday dataset** (`data/holidays.ts`) — trivial maths, hard data — which
also seeds a possible future paid developer API.

See [`RESEARCH.md`](./RESEARCH.md) for the opportunity, what was ruled out, and
sources. See [`CLAUDE.md`](./CLAUDE.md) for the project's rules and honesty
posture.

## Architecture

```
data/holidays.ts            the MOAT: verified, offline public-holiday data per
                            country (+ coverage years, scope notes, sources).
                            Build-time integrity guards.
data/processes.ts           the named-deadline axis (offset + dayType: each
                            process is classified business-day, calendar-day, or
                            an estimate/typical-timeframe — never dressing a
                            calendar-day legal deadline up as a business-day count
                            + honest explainer/caveat + applicable countries).
lib/businessDays.ts         pure, tested engine: add/subtract/count business days
                            AND addCalendarDays for calendar-day deadlines/
                            estimates; REFUSES to answer outside verified coverage.
lib/jsonld.ts, lib/site.ts  structured data + site constants.
components/DeadlineCalculator.tsx   interactive, client-side calculator.
app/page.tsx                home (lists processes + countries).
app/[country]/[process]/    the programmatic grid (one static page per pair).
tests/                      node:test unit tests for the engine.
```

`lib/businessDays.ts` is framework-free and pure, so it can later back a CLI or
an HTTP API without change.

## Run & test

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # statically generates the process × country grid
npm run typecheck  # strict TS, no emit
npm test           # engine unit tests (node --test via tsx)
```

## Honesty posture (enforced)

- **Never guesses** a date outside a country's verified `coverageYears` — returns
  an explicit out-of-range message instead.
- **No fabricated holidays or timeframes.** Holiday dates are checked against an
  official source (recorded per country); offsets are typical, published
  timeframes framed as guidance, not guarantees.
- **Scope is stated** (nationwide holidays only; regional differences disclosed).
- **Not legal or financial advice** — said on every deep page and in the footer.
- Data-integrity guards run at build time and throw on drift.

## Current coverage (MVP)

- **Countries:** United Kingdom (England & Wales), United States (federal),
  Ireland — 2026, each from an official source.
- **Processes (each tagged business-day / calendar-day / estimate):** cheque
  clearing (business), card refund (business), standard delivery (business),
  14-day cooling-off (calendar — the legal clock doesn't pause for weekends),
  one-month notice (calendar), tax refund (estimate, calendar), passport renewal
  (estimate, calendar) → 39 generated process×country pages.

## Needs an owner (Mike)

- Domain + go-live.
- Monetization decision (recommended: free tool first; later a paid
  holiday/business-day API and/or contextual affiliate — never gate the core
  calculator).
- Coverage roadmap (more countries/years, each verified before it ships).

Nothing here is published, deployed, or paid for. No domain, no accounts.
