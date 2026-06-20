import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site";
import { COUNTRY_SLUGS } from "@/data/holidays";
import { processCountryPairs } from "@/data/processes";

/**
 * Programmatic sitemap. Enumerates EVERY static route from the same data that
 * drives generateStaticParams (processCountryPairs) plus the home page, so the
 * sitemap can never drift from the actual generated grid. Absolute URLs come
 * from baseUrl() (env-driven) so they're correct the moment Mike sets
 * NEXT_PUBLIC_SITE_URL.
 *
 * lastModified is anchored to the dataset's verification date rather than the
 * build clock, so a no-content rebuild doesn't churn every <lastmod> and mislead
 * crawlers — it only moves when the underlying data is re-verified.
 */
const LAST_MODIFIED = new Date("2026-06-20"); // dataset verifiedAt anchor

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = baseUrl();

  const home: MetadataRoute.Sitemap[number] = {
    url: `${origin}/`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 1,
  };

  // Country-index pages (the /[country] hub listing that country's deadlines).
  // Same source as their generateStaticParams (COUNTRY_SLUGS), so the sitemap
  // can never drift from the actually-generated routes.
  const countries: MetadataRoute.Sitemap = COUNTRY_SLUGS.map((country) => ({
    url: `${origin}/${country}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const pages: MetadataRoute.Sitemap = processCountryPairs().map(
    ({ country, process }) => ({
      url: `${origin}/${country}/${process}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    })
  );

  return [home, ...countries, ...pages];
}
