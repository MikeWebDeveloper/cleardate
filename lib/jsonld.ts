// Structured-data helpers. HONESTY RULE: we only emit facts we actually compute
// or hold. No invented ratings/reviews; FAQ/HowTo nodes restate the same honest
// copy shown on the page. Answer-engine friendly, never fabricated.

import { SITE } from "./site";
import type { Country } from "@/data/holidays";
import type { Process } from "@/data/processes";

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
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: args.name,
    description: args.description,
    url: `${SITE.url}${args.url}`,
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
  };
}

/** Render JSON-LD safely as a string for a <script> tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
