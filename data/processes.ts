// ClearDate — the "process" axis of the programmatic grid: real-world deadlines
// that people search for, each expressed as a business-day offset. The grid is
// process × country, mirroring WashList's city × service shape.
//
// HONESTY RULES:
//   * Each process states an `offset` (business days) that is GENERAL, widely
//     published guidance — not a promise about a specific bank/court/retailer.
//     The UI must frame these as typical timeframes, not guarantees.
//   * `availableCountries` lists only the countries where the timeframe copy is
//     genuinely applicable. We do not render a process for a country whose rules
//     we haven't checked. Empty/irrelevant pages are worse than no page.
//   * No fabricated statutes. Where a number comes from a rule (e.g. a statutory
//     cooling-off / clearing window) we cite it; otherwise we say "typically".

export type Process = {
  /** Stable slug — part of the URL, never rename. */
  slug: string;
  /** The user-facing question this page answers. */
  question: string;
  shortName: string;
  /** Business days to add to the start date. */
  offset: number;
  /** One-line summary for cards + meta description. */
  blurb: string;
  /** Honest explainer paragraph(s). */
  explainer: string[];
  /** Caveat the UI always shows — this is guidance, not a guarantee. */
  caveat: string;
  /** Country slugs for which this process copy is applicable & checked. */
  availableCountries: string[];
};

export const PROCESSES: Process[] = [
  {
    slug: "bank-transfer-clears",
    question: "When will my cheque clear?",
    shortName: "Cheque clearing",
    offset: 2,
    blurb:
      "A paper cheque paid into a bank account typically clears within about two business days.",
    explainer: [
      "Once you pay a cheque into your account, the funds usually take a couple of business days to clear before you can withdraw them. Weekends and public holidays don't count toward that window — a cheque paid in just before a long weekend takes longer in calendar terms.",
      "Under the UK's cheque imaging system, most cheques clear by the end of the next business day after the day they're paid in; we use two business days as a safe, typical estimate that covers same-day cut-off times.",
    ],
    caveat:
      "Typical timeframe only. Your bank's published clearing cycle and cut-off times are what actually apply — check your bank.",
    availableCountries: ["uk", "ie"],
  },
  {
    slug: "card-refund-arrives",
    question: "When will my card refund arrive?",
    shortName: "Card refund",
    offset: 5,
    blurb:
      "A refund to a debit or credit card commonly lands within about five business days of the retailer issuing it.",
    explainer: [
      "When a retailer processes a refund, it has to travel back through the card networks to your bank before it shows on your statement. Five business days is a common, realistic window; some refunds are faster.",
      "Weekends and public holidays don't process card settlements, so a refund issued just before a holiday takes longer to appear than the raw day count suggests.",
    ],
    caveat:
      "Typical timeframe only. The retailer must issue the refund first, and your card provider's processing time is what ultimately applies.",
    availableCountries: ["uk", "us", "ie"],
  },
  {
    slug: "cooling-off-period-ends",
    question: "When does my 14-day cooling-off period end?",
    shortName: "Cooling-off period",
    offset: 14,
    blurb:
      "Many distance-selling cancellation rights run for 14 calendar days — here we show the business-day view for planning around holidays.",
    explainer: [
      "Statutory cancellation ('cooling-off') rights for many online and distance purchases run for 14 calendar days, not business days. We surface both views: the headline statutory window is calendar-based, while this business-day count helps you plan around weekends and holidays for things like posting a return.",
      "Always rely on the calendar-day deadline for your legal right to cancel; use the business-day figure only for operational planning (e.g. when a courier or office is actually open).",
    ],
    caveat:
      "The legal cooling-off deadline is measured in CALENDAR days. This business-day figure is for planning only and is not legal advice.",
    availableCountries: ["uk", "ie"],
  },
  {
    slug: "standard-delivery-arrives",
    question: "When will standard delivery arrive?",
    shortName: "Standard delivery",
    offset: 5,
    blurb:
      "A typical 'standard' or 'economy' delivery estimate is around five business days from dispatch.",
    explainer: [
      "Most retailers quote standard delivery as a range of business days from when an order is dispatched (not when it's placed). Carriers generally don't deliver or process on weekends or public holidays for standard services, so those days don't count.",
      "We use five business days as a common midpoint; your retailer's own estimate and the carrier's published schedule are what apply to your specific parcel.",
    ],
    caveat:
      "Typical timeframe only. Use your retailer's and carrier's own estimates for your actual order.",
    availableCountries: ["uk", "us", "ie"],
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

// Build-time guard: every process must reference only known countries.
import { COUNTRY_SLUGS } from "./holidays";
for (const p of PROCESSES) {
  for (const c of p.availableCountries) {
    if (!COUNTRY_SLUGS.includes(c)) {
      throw new Error(
        `Process ${p.slug} references unknown country slug "${c}". Add it to data/holidays.ts or remove it.`
      );
    }
  }
}
