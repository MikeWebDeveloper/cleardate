import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  COUNTRY_SLUGS,
  getCountryScope,
  subdivisionsOf,
  subdivisionSegment,
} from "@/data/holidays";
import { ScopePage } from "@/components/ScopePage";
import { scopeQuestion } from "@/lib/answer";

export const dynamicParams = false;

// One hub per country we hold a country-level scope for.
export function generateStaticParams() {
  return COUNTRY_SLUGS.map((country) => ({ country }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  const c = getCountryScope(country);
  if (!c) return {};
  const path = `/${c.slug}`;
  const title = `Is it a holiday in ${c.shortName} today?`;
  const subs = subdivisionsOf(c.countrySlug);
  const description = `Is it a public holiday in ${c.shortName} today? Answer-first, verified against ${c.shortName} public-holiday data${subs.length > 0 ? `, with state/region and bank/court/government breakdowns` : ""} — never a guessed date.`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "ClearDate",
      type: "website",
    },
  };
}

export default async function CountryHubPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  const c = getCountryScope(country);
  if (!c) notFound();

  const subs = subdivisionsOf(c.countrySlug);

  return (
    <ScopePage
      scope={c}
      crumbs={[
        { name: "Home", url: "/" },
        { name: c.name, url: `/${c.slug}` },
      ]}
      related={[
        {
          heading:
            subs.length > 0
              ? `Regions of ${c.shortName}`
              : `Other scopes`,
          items: subs.map((s) => ({
            name: scopeQuestion(s).replace(/^Is it /, "").replace(/\?$/, ""),
            url: `/${c.slug}/${subdivisionSegment(s)}`,
          })),
        },
      ]}
    />
  );
}
