/**
 * Canonical site origin. Reads `NEXT_PUBLIC_SITE_URL` so the moment Mike sets the
 * real domain (env var) every absolute URL — canonical tags, OG images, sitemap,
 * robots, JSON-LD — is correct, with no code change. Until then it falls back to
 * a clearly-placeholder origin (NOT a real domain) so nothing accidentally points
 * at a live site before launch. Any trailing slash is stripped so we can safely
 * concatenate `${baseUrl()}${path}`.
 */
const PLACEHOLDER_ORIGIN = "https://cleardate.example";

export function baseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (raw && raw.length > 0 ? raw : PLACEHOLDER_ORIGIN).replace(/\/+$/, "");
}

export const SITE = {
  name: "ClearDate",
  tagline: "Know exactly when your deadline lands",
  description:
    "Free business-day deadline calculator: work out when a refund, cheque, delivery or cooling-off period actually comes due, skipping weekends and public holidays — by country.",
  // Canonical origin, env-driven via baseUrl(). Placeholder until Mike sets
  // NEXT_PUBLIC_SITE_URL to the real domain before launch.
  get url(): string {
    return baseUrl();
  },
} as const;

/** A fixed "today" used for static generation so example answers are stable and
 * reproducible at build time. The interactive calculator uses the real today in
 * the browser; the server-rendered example just needs a deterministic anchor. */
export const BUILD_TODAY = "2026-06-22"; // a Monday in coverage, deterministic
