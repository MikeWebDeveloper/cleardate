import type { MetadataRoute } from "next";
import { baseUrl } from "@/lib/site";

/**
 * Allow all crawlers (this is a public, indexable pSEO tool site) and point them
 * at the env-driven sitemap so discovery is correct the moment Mike sets
 * NEXT_PUBLIC_SITE_URL.
 */
export default function robots(): MetadataRoute.Robots {
  const origin = baseUrl();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
