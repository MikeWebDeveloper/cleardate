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
  tagline: "Is it a holiday today?",
  description:
    "Answer-first holiday checker: is it a public, bank, court or government holiday today — by country, state and institution? Verified, sourced and dated calendar facts, never a guessed answer.",
  // Canonical origin, env-driven via baseUrl(). Placeholder until Mike sets
  // NEXT_PUBLIC_SITE_URL to the real domain before launch.
  get url(): string {
    return baseUrl();
  },
} as const;

/** A fixed "today" used for static generation so the answer the crawler sees is
 * always a real, dated fact (never an undated "today"). Each leaf page renders
 * its answer "as of" this date; a client-side script upgrades the headline if the
 * visitor loads on a later day (progressive enhancement, never the source of
 * truth). Bump on each daily rebuild. */
export const BUILD_TODAY = "2026-06-24"; // a Wednesday in coverage, deterministic
