export const SITE = {
  name: "ClearDate",
  tagline: "Know exactly when your deadline lands",
  description:
    "Free business-day deadline calculator: work out when a refund, cheque, delivery or cooling-off period actually comes due, skipping weekends and public holidays — by country.",
  // Placeholder origin. Mike to confirm the real domain before launch.
  url: "https://cleardate.example",
} as const;

/** A fixed "today" used for static generation so example answers are stable and
 * reproducible at build time. The interactive calculator uses the real today in
 * the browser; the server-rendered example just needs a deterministic anchor. */
export const BUILD_TODAY = "2026-06-22"; // a Monday in coverage, deterministic
