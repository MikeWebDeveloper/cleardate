# ClearDate — Target Research & Direction (locked)

_Date: 2026-06-20. Author: Director (The Company)._

## Brief & constraints

New experimental venture: faceless, agent-built, async, ≤£50/mo, organic
distribution, unsaturated, and **distinct from the existing portfolio** — NOT a
UK airport cost calculator, NOT Czech mortgage refix, NOT a cookie/storage
extension (TabSweep), NOT a UK exterior-cleaning directory (WashList).

## How I narrowed it (what I ruled out, with evidence)

I evaluated three lanes the brief suggested and rejected the saturated/duplicated
ones:

1. **Another orphaned Manifest-V2 extension** — the lane TabSweep already occupies
   for cookies. I checked the obvious adjacent categories and they're all either
   crowded with strong free MV3 incumbents or off-limits:
   - **Tab managers / suspenders** — crowded; Session Buddy (~1M users), multiple
     active Great Suspender forks, VertiTab, etc. The brief itself warns this is
     feature-deep and saturated.
   - **User-agent switchers** — the orphaned MV2 "Advanced User Agent Switcher"
     (last updated 2021) exists, but there's a strong, polished, free MV3
     incumbent ("User-Agent Switcher and Manager") with Client-Hints support.
     Weak wedge.
   - **Auto-refresh / page monitor** — saturated: Auto Refresh Plus (~428k, MV3),
     Easy Auto Refresh (~1M), and a fully-free option (Auto Refresh Master). No
     clean gap.
   - **Ad-blocking** — explicitly off the table (MV3 cripples it; not a fit).
   Conclusion: the clean free MV3 gaps in utility extensions are largely taken or
   already in our portfolio. Not a distinct, unsaturated opening right now.

2. **pSEO directory** — the lane WashList already occupies (city × service
   directory with listing fees). Duplicating the *model* fails the
   "distinct" test. A pSEO *tool/data* site is distinct from a *directory*.

3. **Generic privacy micro-tools** — validated 2026 trend (no-login, no-upload,
   client-side tools), but the obvious niches are saturated:
   - **EXIF/metadata removers** — multiple strong privacy-first incumbents
     (MetaClean, EXIF Remover) already do client-side-only.
   - **Subtitle shift/convert (SRT/VTT)** — many free, client-side incumbents
     (Subtitles Edit, SubShifter, SubtitleTools, digtools, Ebby, etc.).

## The opening I locked

While researching "business days / working days" tooling I found the real gap.
The **generic** "business days calculator" is crowded (timeanddate, gigacalculator,
workdaycounter "100+ countries", lazytools, etc.). But every one of those makes
the **user** already know the offset (you type "how many working days between two
dates"). **Nobody answers the *named*, high-intent question** people actually
search: *"when will my refund arrive?"*, *"when does my cheque clear?"*, *"when
does my 14-day cooling-off period end?"*, *"when will standard delivery arrive?"*
— each of which is just a business-day offset, by country, accounting for that
country's public holidays.

That reframing is the wedge:

- **Distinct** from the portfolio: it's a *tool/data* site, not a directory
  (WashList), not an extension (TabSweep), not a single-country cost calculator
  (airport / mortgage). It spans many countries and many named processes.
- **Programmatic & evergreen**: the page set is `process × country`. Each is a
  real, recurring search with stable intent. Easy to expand by adding rows to two
  data files.
- **A genuine moat**: business-day arithmetic is trivial and commoditised; what's
  hard and valuable is **correct, jurisdiction-specific, verified public-holiday
  data**, held **offline**. That same dataset is the basis of a future paid
  developer **API** (the existing holiday-API market — Nager.Date free,
  HolidayAPI/World Data API freemium/paywalled — proves there's willingness to
  pay for reliable holiday/business-day data).
- **Fits the constraints**: faceless, agent-built, fully static + client-side
  (≤£50/mo, no runtime API), organic distribution via long-tail intent queries.

### Decision (locked direction for build)

Build **ClearDate**: a free, honest, client-side business-day deadline engine.
One indexable page per applicable **process × country**, each with an interactive
calculator that shows the resulting date **and** the weekends/holidays it
skipped (transparent, not a black box). Backed by an offline, source-verified
holiday dataset that doubles as the seed of a future paid API.

Positioning: *"Know exactly when your deadline lands — skipping weekends and your
country's public holidays."*

## Honesty / verification posture (built into the code)

- The engine **refuses to answer** outside a country's verified `coverageYears`
  (`outOfRange`) instead of guessing — no plausible-looking wrong dates.
- Every country carries a real `sourceUrl` + `verifiedAt`; build-time guards throw
  on non-ISO dates, holidays outside coverage, or unknown country references.
- Holiday lists are nationwide-only and **say so** (`scopeNote`); regional
  precision is never implied.
- Offsets are *typical* timeframes framed as guidance, never guarantees; the
  cooling-off page notes the legal deadline is calendar-based. Footer + every deep
  page state "not legal/financial advice."

## Coverage (all verified 2026-06-20)

### MVP (initial)
- **Countries:** UK (England & Wales bank holidays), US (federal holidays),
  Ireland (national public holidays) — 2026.
- **Processes:** cheque clearing, card refund, 14-day cooling-off, standard
  delivery — 10 applicable process×country pages generated.

### Expansion (no-gate advancement, 2026-06-20)
- **Scopes (8):** UK split into three verified bank-holiday scopes —
  England & Wales (`uk`), Scotland (`uk-scotland`, incl. 2nd January,
  St Andrew's Day and the one-off 2026 World Cup bank holiday from gov.uk),
  Northern Ireland (`uk-northern-ireland`, incl. St Patrick's Day and the
  Battle of the Boyne); plus US, Ireland, **Canada** (federal statutory +
  federal public-service days), **Australia** (the nationwide-common set, with
  a strong scope note that weekend substitutes vary by state), and **Germany**
  (the nine bundeseinheitlich holidays, no weekend substitution).
- **Years:** every scope now covers **2026 AND 2027** (151 verified holiday
  records). Sources: gov.uk/bank-holidays(.json), opm.gov, gov.ie, canada.ca
  (CRA + ESDC), fairwork.gov.au, bmi.bund.de.
- **Processes (7):** added **tax refund** (business) and **passport renewal**
  (business, UK-only standard service); added **notice period** (CALENDAR) and
  re-modelled **cooling-off** as genuinely CALENDAR-day. Introduced a
  `dayType: "business" | "calendar"` field so the engine never dresses a
  calendar-day legal deadline up as a business-day count — calendar processes
  count every day and flag the next working day for logistics.
- **Engine:** added `addCalendarDays` (every day counts, refuses out of
  coverage, reports next working day). Build-time integrity guards extended:
  duplicate-slug detection, https-only sources, ISO `verifiedAt`, rejection of
  impossible calendar dates and empty names, and a guard that every declared
  coverage year actually holds at least one holiday record.
- **Grid:** 39 process×country pages + home + 404 = **42 static routes**.
- **Design:** business-vs-calendar mode badges, skipped-days breakdown,
  next-working-day flag for calendar deadlines, copy-to-clipboard, dark-mode,
  responsive two-column cards, and a third "is this data official?" FAQ.

## Open questions for Mike (owner-gated)

- Domain + go-live.
- Monetization stance (recommend: free tool first; later a paid
  holiday/business-day API and/or contextual affiliate — never gate the core
  calculator).
- Coverage roadmap: which countries/years to verify and add next.

## Sources

- Chrome MV2 status / orphaned extensions (lane I rejected) —
  https://www.superchargebrowser.com/library/chrome-manifest-v2-vs-v3-extensions/
- Tab managers / suspenders saturation —
  https://www.superchargebrowser.com/library/best-tab-suspender-extensions-chrome-2026/
- Auto-refresh incumbents (Auto Refresh Plus, Easy Auto Refresh) —
  https://chrome-stats.com/d/hgeljhfekpckiiplhkigfehkdpldcggm ,
  https://chrome-stats.com/d/aabcgdmkeabbnleenpncegpcngjpnjkc
- No-login/no-upload client-side tools trend 2026 —
  https://dev.to/nologintools/april-2026-roundup-best-new-free-tools-no-signup-required-fk5
- EXIF remover incumbents (saturated) — https://metaclean.app/ , https://exifremover.com/
- Subtitle tools (saturated) — https://subshifter.bitsnbites.eu/ , https://subtitlesedit.com/subtitle-time-shifter
- Generic business-days calculators (crowded, but offset-first) —
  https://www.timeanddate.com/date/workdays.html , https://workdaycounter.com/ ,
  https://www.gigacalculator.com/calculators/working-days-calculator.php
- Holiday/business-day APIs (proves paid-data demand for the moat) —
  https://date.nager.at/API (free) , https://worlddataapi.com/compare/holiday-apis (freemium/paywalled)
- UK bank holidays (data source, all 3 nations 2026–2027) — https://www.gov.uk/bank-holidays
- US federal holidays (data source) — https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/
- Ireland public holidays (data source) — https://www.gov.ie/en/publication/bc1d6-public-holidays/
- Canada federal statutory holidays (data source) — https://www.canada.ca/en/revenue-agency/services/tax/public-holidays.html and https://www.canada.ca/en/services/jobs/workplace/federal-labour-standards/vacations-holidays.html
- Australia public holidays (data source, per-state, nationwide-common set) — https://www.fairwork.gov.au/employment-conditions/public-holidays
- Germany nationwide statutory holidays (data source) — https://www.bmi.bund.de/DE/themen/verfassung/staatliche-symbole/nationale-feiertage/nationale-feiertage-artikel.html
