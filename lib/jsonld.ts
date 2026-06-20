// Structured-data helpers. HONESTY RULE: we only emit facts we actually compute
// or hold. No invented ratings/reviews; FAQ/HowTo nodes restate the same honest
// copy shown on the page. Answer-engine friendly, never fabricated.

import { SITE } from "./site";
import { LATEST_VERIFIED_AT, type Country } from "@/data/holidays";
import type { Process } from "@/data/processes";

/**
 * Freshness anchor for all `dateModified` fields. Anchored to the real
 * dataset-verification date (the latest `verifiedAt` across the holiday data),
 * NEVER the build clock — a no-content rebuild must not churn freshness signals
 * or mislead crawlers. Moves only when the underlying data is re-verified.
 */
const DATE_MODIFIED = LATEST_VERIFIED_AT;

/** FAQPage node for a process × country page. */
export function faqJsonLd(qa: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qa.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** BreadcrumbList for a deep page. `items` are {name, url} in order. */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE.url}${it.url}`,
    })),
  };
}

/**
 * CollectionPage node for a country index page that lists the named-deadline
 * calculators available for that country. The ItemList restates only what's on
 * the page (the same links to /[country]/[process]) — no invented facts.
 */
export function collectionPageJsonLd(args: {
  name: string;
  description: string;
  url: string;
  items: { name: string; url: string }[];
  /** Optional override; defaults to the dataset's latest verifiedAt. */
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: args.name,
    description: args.description,
    url: `${SITE.url}${args.url}`,
    // Freshness anchored to real data-verification, never the build clock.
    dateModified: args.dateModified ?? DATE_MODIFIED,
    isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: args.items.map((it, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: it.name,
        url: `${SITE.url}${it.url}`,
      })),
    },
  };
}

/** WebApplication node for a process × country page (a free calculator). */
export function calculatorJsonLd(process: Process, country: Country) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${process.shortName} date calculator (${country.shortName})`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    description: process.blurb,
    // Freshness anchored to THIS country's real holiday-data verification date,
    // never the build clock — honest to the data actually shown on this page.
    dateModified: country.verifiedAt,
    offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    // Freshness anchored to real data-verification, never the build clock.
    dateModified: DATE_MODIFIED,
  };
}

/**
 * Organization entity node — the top AEO lever: makes the brand a resolvable,
 * named entity for answer engines (Organization + sameAs). The `sameAs` targets
 * are OWNER-GATED placeholders: Mike supplies the real LinkedIn / Crunchbase /
 * Wikidata / X URLs for The Company before launch. Until then we emit an empty
 * `sameAs` so we never assert a profile that doesn't exist (honesty rule). The
 * entity itself (name/url/description) is real and safe to ship now.
 */
export function organizationJsonLd() {
  // OWNER-GATED: replace with The Company's real profile URLs (Mike's call).
  // Kept empty rather than fabricated so no false identity is claimed.
  const sameAs: string[] = [
    // "https://www.linkedin.com/company/<the-company>",
    // "https://www.crunchbase.com/organization/<the-company>",
    // "https://x.com/<the-company>",
  ];

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/** Render JSON-LD safely as a string for a <script> tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
