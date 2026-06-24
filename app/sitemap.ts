import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site";
import {
  COUNTRY_SLUGS,
  LATEST_VERIFIED_AT,
  institutionParams,
  subdivisionParams,
} from "@/data/holidays";

/**
 * Programmatic sitemap. Enumerates EVERY static route from the same data that
 * drives generateStaticParams (country hubs + subdivision + institution pages)
 * plus the home page, so the sitemap can never drift from the generated grid.
 * Absolute URLs come from baseUrl() (env-driven) so they're correct the moment
 * Mike sets NEXT_PUBLIC_SITE_URL.
 *
 * lastModified is anchored to the dataset's verification date rather than the
 * build clock, so a no-content rebuild doesn't churn every <lastmod> and mislead
 * crawlers — it only moves when the underlying data is re-verified.
 */
const LAST_MODIFIED = new Date(LATEST_VERIFIED_AT);

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = baseUrl();

  const home: MetadataRoute.Sitemap[number] = {
    url: `${origin}/`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "daily",
    priority: 1,
  };

  const countries: MetadataRoute.Sitemap = COUNTRY_SLUGS.map((country) => ({
    url: `${origin}/${country}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const subdivisions: MetadataRoute.Sitemap = subdivisionParams().map(
    ({ country, subdivision }) => ({
      url: `${origin}/${country}/${subdivision}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "daily",
      priority: 0.8,
    })
  );

  const institutions: MetadataRoute.Sitemap = institutionParams().map(
    ({ country, subdivision, institution }) => ({
      url: `${origin}/${country}/${subdivision}/${institution}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "daily",
      priority: 0.8,
    })
  );

  return [home, ...countries, ...subdivisions, ...institutions];
}
