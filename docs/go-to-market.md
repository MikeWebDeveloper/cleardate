# ClearDate — Go-to-Market & Launch Plan

_Owner: Head of Marketing. Source of truth: `CLAUDE.md` + `RESEARCH.md`._
_Status: planning/setup only. Nothing here is live, posted, or paid for._

## One-line positioning

**Know exactly when your deadline lands — we skip the weekends and your
country's public holidays for you.**

Supporting line: *the free, honest answer to "when will my refund / cheque /
delivery / cooling-off period actually arrive?" — per country, showing every day
we skipped.*

## ICP — who we're for

Not a persona deck; an **intent**. The ICP is anyone who has just been told
"X business days" and wants the actual calendar date:

- *"When will my refund arrive UK"*, *"how long does a cheque take to clear"*,
  *"when does my 14-day cooling-off period end"*, *"standard delivery how many
  working days"*, *"when will my tax refund come"*, *"passport renewal how long"*.
- Real people mid-transaction (just returned an item, awaiting a refund, posted a
  passport form), not researchers. High intent, low patience, one answer needed,
  then gone. They don't want an account, an app, or a newsletter.
- Geography follows the data: UK (England & Wales, Scotland, Northern Ireland),
  US, Ireland, Canada, Australia, Germany — 2026–2027.

We do **not** chase the generic "business days between two dates" searcher — that
lane is crowded (timeanddate, gigacalculator, workdaycounter) and those users
already know their offset. Our wedge is the *named* question, which they don't
phrase as a calculator query.

## Why this is fundamentally an SEO / answer-engine play

The audience self-selects by typing the exact named-deadline query into a search
box or an AI assistant. There is no "awareness" problem to solve with ads — the
demand already exists as long-tail search intent; it's just unanswered well.
That makes this an organic-search and answer-engine (GEO) play before anything
else:

1. **Intent is the funnel.** Each `process × country` page targets one specific,
   recurring, evergreen query with unambiguous intent. Match the page to the
   query and the conversion (an answer delivered) is instant.
2. **Long-tail, low-competition.** Generic calculators rank for "business days
   calculator"; almost nobody owns *"when does my cooling-off period end in
   Ireland"*. The grid is purpose-built for the tail.
3. **Answer engines reward exactly our format.** A clear, factual, structured
   answer with a worked example and honest `FAQPage`/`WebApplication` JSON-LD is
   what ChatGPT/Gemini/Perplexity cite. We give the citable fact; honesty is the
   ranking strategy, not a constraint on it.
4. **It compounds and is faceless.** Static pages, no personal brand, no posting
   treadmill — index once, earn traffic indefinitely. Fits faceless/async/≤£50.

### The 2–3 best organic channels (priority order)

1. **Organic search / pSEO grid (primary, ~80% of effort).** The 39
   `process × country` static pages are the channel. This is owned with
   **growth-seo**: Marketing prioritises *which* pages to sharpen first by intent
   and conviction; growth-seo owns titles/meta, JSON-LD, internal linking, worked
   examples. Everything else feeds this.
2. **Answer engines / GEO (co-primary, same asset, different surface).** Make the
   same pages the cleanest citable source: explicit "what counts as a business
   day here", a worked example in static HTML, an "is this data official?" FAQ
   pointing at the per-country `sourceUrl`. No extra content treadmill — it's the
   grid, structured for citation.
3. **Earned links via the dataset (secondary, slow-compounding moat).** The
   verified, sourced, offline holiday dataset is genuinely linkable. A free,
   honest "UK/US/IE/CA/AU/DE public holidays 2026–2027, with sources" reference
   (and later a free read-only API or downloadable list) is the kind of asset devs
   and writers cite — earning the domain authority that lifts the whole grid.
   This is the bridge to the paid-API moat below. *(Any outreach is owner-gated.)*

Explicitly **not** doing now: paid ads, social posting cadence, influencers,
newsletters, communities-spam. They break faceless/async/≤£50 or invite
self-promotion bans. Organic content seeding (e.g. answering a real question in a
relevant thread) is possible later but is owner-gated (needs an account) and must
be genuinely helpful, never link-dropping.

## The moat angle

Business-day arithmetic is trivial and commoditised. The defensible asset is
**correct, jurisdiction-specific, source-verified public-holiday data held
offline** (`data/holidays.ts`: 8 scopes × 2026–2027, each with `sourceUrl` +
`verifiedAt`, build-time integrity guards). Two compounding effects:

- **For SEO/GEO:** being demonstrably the *correct, sourced* answer is what earns
  citations and links — the honesty posture is the marketing moat.
- **For monetisation (owner-gated, future):** the same dataset seeds a paid
  developer **holiday/business-day API**. The market exists (Nager.Date free,
  HolidayAPI / World Data API freemium/paywalled), proving willingness to pay for
  reliable holiday data. The free consumer tool is the top of that funnel and the
  proof of data quality; we **never gate the core calculator**.

## Launch checklist

### No-gate (Marketing/agents can do now — planning & staging)
- [ ] Lock positioning line + the per-page intent map (which query each page
      targets). _(Done in this doc; refine with growth-seo.)_
- [ ] First-30-days priority list of `process × country` pages (below).
- [ ] Draft homepage + per-page meta/positioning copy for growth-seo to wire
      (review-first; honest, no guarantees).
- [ ] Draft the "public holidays 2026–2027, with sources" reference-asset concept
      as the future link magnet.
- [ ] Define the success metric + a Search Console review cadence (below).
- [ ] Stage (do not send) a short, honest list of where the dataset/tool would be
      a *genuinely useful* answer — for Mike to approve before any outreach.
- [ ] Pre-write launch copy variants (one-liner, longer blurb) so the outward
      step is one approval, not a writing task.

### Owner-gated (Mike only — escalate, do not act)
- [ ] **Buy the domain** + decide go-live. (Blocks everything outward; nothing
      indexes without it.)
- [ ] Deploy / make the grid publicly reachable.
- [ ] Set up Search Console + sitemap submission (needs the live domain + account).
- [ ] Any social/forum/directory **account** or post; any outreach email.
- [ ] Monetisation decision (free tool first; later paid API and/or contextual
      affiliate — never gate the calculator).
- [ ] Activate ads/affiliate, or launch/charge for the API.

## First-30-days content angles (priority order)

Prioritise by **intent clarity × search volume × our conviction in the
timeframe**, starting where the UK/English-language tail is strongest and the
copy is most defensibly correct. (Effort = sharpening copy/meta/example with
growth-seo, not new code — the pages already generate.)

1. **`card-refund-arrives` — UK first, then US, IE.** Highest everyday volume;
   "when will my refund arrive" is a constant, frustrated query. Lead page.
2. **`bank-transfer-clears` — UK, IE.** ("how long does a bank transfer / cheque
   take to clear", 2 business days.) Clear, recurring, low-competition intent.
3. **`cooling-off-period-ends` — UK, IE, DE.** Distinctive angle: we model it as a
   genuine **calendar-day** legal deadline and *say so* — honest where generic
   calculators get it wrong. Strong GEO/citation candidate.
4. **`standard-delivery-arrives` — UK, US.** High volume, universal intent.
5. **`tax-refund-arrives` — UK, US, IE, CA, AU.** Seasonal spikes; broad country
   spread already supported.
6. **`passport-renewal-arrives` — UK (England & Wales / Scotland / NI).** Niche
   but high-intent and almost unanswered; UK-only standard service.
7. **`notice-period-ends` — calendar.** Lower priority; useful, fills the grid.

Country sequencing: **UK (all three bank-holiday scopes) → US → Ireland →
Canada / Australia / Germany.** Lead with English-language, UK-strongest pages
where our verified data is richest, then widen. Keep every page genuinely useful —
no thin doorway pages; drop a process×country pair if we can't stand behind the
timeframe for that country.

## The key metric

**Organic clicks from target named-deadline queries** — i.e. indexed
`process × country` pages actually *ranking and getting clicked* for the query
they target (Search Console impressions → clicks per page), not raw pageviews or
vanity totals. Early leading indicator: **# of pages indexed and ranking
top-10 for their named query.** Secondary (moat signal): **referring domains to
the holiday-data pages** — the input to both authority and the future API
audience.

_No traction is claimed here. Until Mike approves the domain and go-live, these
are targets and a plan, not results._
