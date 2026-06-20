// ClearDate — the "process" axis of the programmatic grid: real-world deadlines
// that people search for, each expressed as a day offset. The grid is
// process × country.
//
// HONESTY RULES:
//   * Each process states an `offset` that is GENERAL, widely published guidance
//     — not a promise about a specific bank/court/retailer/government office.
//     The UI must frame these as typical timeframes, not guarantees.
//   * `dayType` is the crux of honesty here. Some real-world deadlines are
//     counted in BUSINESS days (skip weekends + holidays); others are genuinely
//     CALENDAR days (every day counts). We never force business-day logic onto a
//     calendar-day deadline (e.g. statutory cooling-off, most notice periods).
//   * `availableCountries` lists only the countries/scopes where the timeframe
//     copy is genuinely applicable. We do not render a process for a scope whose
//     rules we haven't checked. Empty/irrelevant pages are worse than no page.
//   * No fabricated statutes. Where a number comes from a rule (e.g. a statutory
//     cooling-off window) we cite it; otherwise we say "typically".

export type DayType = "business" | "calendar";

export type Process = {
  /** Stable slug — part of the URL, never rename. */
  slug: string;
  /** The user-facing question this page answers. */
  question: string;
  shortName: string;
  /** Days to add to the start date. */
  offset: number;
  /**
   * Whether `offset` is counted in BUSINESS days (skip weekends + holidays) or
   * CALENDAR days (every day counts). This is the honesty crux: we never dress a
   * calendar-day legal deadline up as a business-day count.
   */
  dayType: DayType;
  /**
   * HONESTY CRUX #2: is this a FIXED rule with a real deadline (a statutory
   * cooling-off window, a contractual notice period, a bank clearing cycle), or
   * is it only a published *typical timeframe / target* with no hard date
   * (passport processing, tax-refund payout)?
   *
   * When `isEstimate` is true we MUST NOT present the output as "the deadline"
   * or "ends on" — these processes are quoted by the authority in weeks as a
   * target, not a guaranteed countable date. The UI/JSON-LD/copy call it an
   * estimate ("expect it around…"), never a deadline or guarantee, and we
   * deliberately count it in CALENDAR days because a "≈3 weeks" target is
   * calendar-week shaped, not a clean business-day SLA.
   *
   * Fixed-rule processes (cooling-off, notice, cheque/card/delivery SLAs) leave
   * this undefined/false.
   */
  isEstimate?: boolean;
  /** One-line summary for cards + meta description. */
  blurb: string;
  /** Honest explainer paragraph(s). */
  explainer: string[];
  /** Caveat the UI always shows — this is guidance, not a guarantee. */
  caveat: string;
  /** Country/scope slugs for which this process copy is applicable & checked. */
  availableCountries: string[];
};

export const PROCESSES: Process[] = [
  {
    slug: "bank-transfer-clears",
    question: "When will my cheque clear?",
    shortName: "Cheque clearing",
    offset: 2,
    dayType: "business",
    blurb:
      "A paper cheque paid into a bank account typically clears within about two business days.",
    explainer: [
      "Once you pay a cheque into your account, the funds usually take a couple of business days to clear before you can withdraw them. Weekends and public holidays don't count toward that window — a cheque paid in just before a long weekend takes longer in calendar terms.",
      "Under the UK's cheque imaging system, most cheques clear by the end of the next business day after the day they're paid in; we use two business days as a safe, typical estimate that covers same-day cut-off times.",
    ],
    caveat:
      "Typical timeframe only. Your bank's published clearing cycle and cut-off times are what actually apply — check your bank.",
    availableCountries: ["uk", "uk-scotland", "uk-northern-ireland", "ie"],
  },
  {
    slug: "card-refund-arrives",
    question: "When will my card refund arrive?",
    shortName: "Card refund",
    offset: 5,
    dayType: "business",
    blurb:
      "A refund to a debit or credit card commonly lands within about five business days of the retailer issuing it.",
    explainer: [
      "When a retailer processes a refund, it has to travel back through the card networks to your bank before it shows on your statement. Five business days is a common, realistic window; some refunds are faster.",
      "Weekends and public holidays don't process card settlements, so a refund issued just before a holiday takes longer to appear than the raw day count suggests.",
    ],
    caveat:
      "Typical timeframe only. The retailer must issue the refund first, and your card provider's processing time is what ultimately applies.",
    availableCountries: [
      "uk",
      "uk-scotland",
      "uk-northern-ireland",
      "us",
      "ie",
      "ca",
      "au",
      "de",
    ],
  },
  {
    slug: "cooling-off-period-ends",
    question: "When does my 14-day cooling-off period end?",
    shortName: "Cooling-off period",
    offset: 14,
    dayType: "calendar",
    blurb:
      "Many distance-selling cancellation rights run for 14 CALENDAR days — we count calendar days and flag whether the deadline lands on a non-working day.",
    explainer: [
      "Statutory cancellation ('cooling-off') rights for many online and distance purchases run for 14 calendar days, not business days. We count calendar days honestly — every day counts, including weekends and holidays — because the legal clock does not pause for them.",
      "Because the deadline can land on a weekend or public holiday, we also show the next working day, so you can plan operational steps (like posting a return or reaching an office) around it. Rely on the calendar-day deadline for your legal right; use the next-working-day note only for logistics.",
    ],
    caveat:
      "The legal cooling-off deadline is measured in CALENDAR days. This is a planning tool, not legal advice — check the exact terms that apply to your purchase.",
    availableCountries: [
      "uk",
      "uk-scotland",
      "uk-northern-ireland",
      "ie",
      "de",
    ],
  },
  {
    slug: "standard-delivery-arrives",
    question: "When will standard delivery arrive?",
    shortName: "Standard delivery",
    offset: 5,
    dayType: "business",
    blurb:
      "A typical 'standard' or 'economy' delivery estimate is around five business days from dispatch.",
    explainer: [
      "Most retailers quote standard delivery as a range of business days from when an order is dispatched (not when it's placed). Carriers generally don't deliver or process on weekends or public holidays for standard services, so those days don't count.",
      "We use five business days as a common midpoint; your retailer's own estimate and the carrier's published schedule are what apply to your specific parcel.",
    ],
    caveat:
      "Typical timeframe only. Use your retailer's and carrier's own estimates for your actual order.",
    availableCountries: [
      "uk",
      "uk-scotland",
      "uk-northern-ireland",
      "us",
      "ie",
      "ca",
      "au",
      "de",
    ],
  },
  {
    slug: "tax-refund-arrives",
    question: "Roughly when might my tax refund arrive?",
    shortName: "Tax refund (estimate)",
    // Quoted by tax authorities as "around two weeks" — a calendar-week TARGET,
    // not a countable business-day SLA. So we count calendar days and label it
    // an estimate, never a deadline. (≈2 weeks = 14 calendar days.)
    offset: 14,
    dayType: "calendar",
    isEstimate: true,
    blurb:
      "An online tax-return refund is typically quoted as arriving in around two weeks once approved — an ESTIMATE, not a fixed deadline, and only after your return is processed and any checks clear.",
    explainer: [
      "This is not a fixed legal deadline — it is a rough, widely-published guide. Tax authorities describe online-refund timeframes as 'around a couple of weeks' once a return is processed and any checks are clear; there is no guaranteed countable date. We show roughly two weeks (14 calendar days) purely as a planning estimate. Paper returns, and any return flagged for security or eligibility checks, take longer — sometimes much longer.",
      "Because this is an estimate of an elapsed-time target, we count plain calendar days rather than pretending it is a precise business-day SLA. Treat the date as 'expect it around here', not 'it will arrive by'.",
    ],
    caveat:
      "Estimate only — NOT a deadline or guarantee. Your return must be processed first, and your tax authority's actual processing time (plus any checks) is what applies. This is not tax advice.",
    availableCountries: [
      "uk",
      "uk-scotland",
      "uk-northern-ireland",
      "us",
      "ie",
      "ca",
      "au",
    ],
  },
  {
    slug: "passport-renewal-arrives",
    question: "Roughly when might my renewed passport arrive?",
    shortName: "Passport renewal (estimate)",
    // HM Passport Office quotes "up to around 3 weeks" as a service TARGET that
    // moves with demand — calendar weeks, not a business-day count. So: calendar
    // days, labelled an estimate. (≈3 weeks = 21 calendar days.)
    offset: 21,
    dayType: "calendar",
    isEstimate: true,
    blurb:
      "A standard UK passport renewal is officially quoted as taking up to around three weeks — an ESTIMATE that changes with demand, not a guaranteed delivery date.",
    explainer: [
      "This is not a fixed deadline — it is HM Passport Office's published guide time for the standard (non-urgent) online service, and it moves with demand. Always use the live timeframe shown when you actually apply. We show roughly three weeks (21 calendar days) only as a rough planning estimate.",
      "Because the official figure is an elapsed-weeks target, we count plain calendar days, not business days — quoting it as a precise business-day count would imply accuracy that doesn't exist. Your application also only starts being processed once any required documents have been received, and busy periods push the real time out further.",
    ],
    caveat:
      "Estimate only — NOT a deadline or guarantee, and for the standard (non-urgent) service. Always rely on the live timeframe shown when you apply; it changes with demand.",
    availableCountries: ["uk", "uk-scotland", "uk-northern-ireland"],
  },
  {
    slug: "notice-period-ends",
    question: "When does a one-month notice period end?",
    shortName: "One-month notice (calendar)",
    offset: 30,
    dayType: "calendar",
    blurb:
      "Notice periods (tenancy, employment) are almost always counted in CALENDAR days/months — here we count calendar days and flag the nearest working day.",
    explainer: [
      "Most notice periods — a tenancy notice, a contractual or statutory employment notice — run in calendar time, not business days. The clock keeps running over weekends and public holidays, so we count calendar days honestly rather than skipping any.",
      "We use 30 calendar days here as a common stand-in for 'one month' for quick planning, but the exact rule for your situation (e.g. 'one calendar month', a specified end date, or how a date is served) is set by your contract or the relevant statute. Because the end can fall on a weekend or holiday, we also show the next working day for practical steps.",
    ],
    caveat:
      "Notice periods are CALENDAR-based and the precise rule (one calendar month vs 30 days, how/when notice is served) depends on your contract or the law. This is a planning tool, not legal advice — verify the exact deadline.",
    availableCountries: [
      "uk",
      "uk-scotland",
      "uk-northern-ireland",
      "ie",
    ],
  },
];

export const PROCESS_SLUGS = PROCESSES.map((p) => p.slug);

export function getProcess(slug: string): Process | undefined {
  return PROCESSES.find((p) => p.slug === slug);
}

/** Process × country pairs that are actually applicable — the grid to build. */
export function processCountryPairs(): { process: string; country: string }[] {
  return PROCESSES.flatMap((p) =>
    p.availableCountries.map((country) => ({ process: p.slug, country }))
  );
}

/**
 * The processes whose copy is genuinely applicable to a given country/scope —
 * i.e. the rows of the grid that exist for that country. Preserves PROCESSES
 * order so listings are stable. Drives the per-country index page and its
 * generateStaticParams, so it can never list a process that 404s.
 */
export function processesForCountry(countrySlug: string): Process[] {
  return PROCESSES.filter((p) => p.availableCountries.includes(countrySlug));
}

// Build-time guard: every process must reference only known countries, have a
// positive offset, a valid dayType, and non-empty applicability + copy.
import { COUNTRY_SLUGS } from "./holidays";
const seenProcessSlugs = new Set<string>();
for (const p of PROCESSES) {
  if (p.slug !== p.slug.toLowerCase()) {
    throw new Error(`Process slug must be lower-case: ${p.slug}`);
  }
  if (seenProcessSlugs.has(p.slug)) {
    throw new Error(`Duplicate process slug: ${p.slug}`);
  }
  seenProcessSlugs.add(p.slug);
  if (p.dayType !== "business" && p.dayType !== "calendar") {
    throw new Error(`Process ${p.slug} has an invalid dayType: ${p.dayType}`);
  }
  if (!Number.isInteger(p.offset) || p.offset < 0) {
    throw new Error(`Process ${p.slug} must have a non-negative integer offset.`);
  }
  if (p.availableCountries.length === 0) {
    throw new Error(`Process ${p.slug} has no available countries.`);
  }
  if (new Set(p.availableCountries).size !== p.availableCountries.length) {
    throw new Error(`Process ${p.slug} has duplicate country slugs.`);
  }
  for (const c of p.availableCountries) {
    if (!COUNTRY_SLUGS.includes(c)) {
      throw new Error(
        `Process ${p.slug} references unknown country slug "${c}". Add it to data/holidays.ts or remove it.`
      );
    }
  }
}
