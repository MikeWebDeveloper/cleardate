import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { COUNTRY_SLUGS, getCountry } from "@/data/holidays";
import { processesForCountry } from "@/data/processes";
import {
  breadcrumbJsonLd,
  collectionPageJsonLd,
  jsonLdScript,
} from "@/lib/jsonld";

export const dynamicParams = false;

// One country-index page per country/scope we actually hold data for.
export function generateStaticParams() {
  return COUNTRY_SLUGS.map((country) => ({ country }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  const c = getCountry(country);
  if (!c) return {};
  const processes = processesForCountry(c.slug);
  const path = `/${c.slug}`;
  const title = `${c.name} deadline calculators`;
  const description = `Work out when refunds, cheques, deliveries, cooling-off and other deadlines come due in ${c.shortName}. ${processes.length} calculator${processes.length === 1 ? "" : "s"} counting against verified ${c.shortName} public-holiday data — never a guessed date.`;
  return {
    // Relative canonical/OG paths resolve against metadataBase (set in the root
    // layout from the env-driven origin), so they're correct once Mike sets
    // NEXT_PUBLIC_SITE_URL — no per-page hardcoded domain.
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

export default async function CountryIndexPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  const c = getCountry(country);
  if (!c) notFound();

  const processes = processesForCountry(c.slug);

  const crumbItems = [
    { name: "Home", url: "/" },
    { name: c.name, url: `/${c.slug}` },
  ];
  const collectionItems = processes.map((p) => ({
    name: `${p.question} (${c.shortName})`,
    url: `/${c.slug}/${p.slug}`,
  }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(breadcrumbJsonLd(crumbItems)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            collectionPageJsonLd({
              name: `${c.name} deadline calculators`,
              description: `Named-deadline calculators for ${c.shortName}, counted against verified ${c.shortName} public-holiday data.`,
              url: `/${c.slug}`,
              items: collectionItems,
            })
          ),
        }}
      />

      <p className="crumbs">
        <Link href="/">Home</Link> / {c.name}
      </p>

      <h1>{c.name} deadline calculators</h1>
      <p className="lead">
        When does it actually come due in {c.shortName}? Pick a deadline below —
        each one counts against verified {c.shortName} public-holiday data and
        refuses to guess outside the years it holds.
      </p>

      <h2>Deadlines we cover for {c.shortName}</h2>
      <ul className="cards">
        {processes.map((p) => (
          <li className="card" key={p.slug}>
            <div className="card-top">
              <Link href={`/${c.slug}/${p.slug}`}>
                {p.question} ({c.shortName})
              </Link>
              <span
                className="mode-badge"
                data-mode={p.isEstimate ? "estimate" : p.dayType}
              >
                {p.isEstimate
                  ? "Estimate"
                  : p.dayType === "calendar"
                  ? "Calendar days"
                  : "Business days"}
              </span>
            </div>
            <p>{p.blurb}</p>
          </li>
        ))}
      </ul>

      <h2>What counts as a holiday here</h2>
      <p className="muted">{c.scopeNote}</p>

      <p className="source">
        Holiday data source for {c.name}:{" "}
        <a href={c.sourceUrl} rel="nofollow noopener">
          {c.sourceUrl}
        </a>{" "}
        (verified {c.verifiedAt}). Coverage: {c.coverageYears[0]}
        {c.coverageYears[0] === c.coverageYears[1]
          ? ""
          : `–${c.coverageYears[1]}`}
        . {Object.keys(c.holidays).length} verified public holidays. These are
        typical-timeframe planning tools, not legal or financial advice.
      </p>
    </>
  );
}
