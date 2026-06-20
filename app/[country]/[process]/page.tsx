import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCountry } from "@/data/holidays";
import { getProcess, processCountryPairs } from "@/data/processes";
import { DeadlineCalculator } from "@/components/DeadlineCalculator";
import { addBusinessDays, formatLong } from "@/lib/businessDays";
import { BUILD_TODAY } from "@/lib/site";
import {
  breadcrumbJsonLd,
  calculatorJsonLd,
  faqJsonLd,
  jsonLdScript,
} from "@/lib/jsonld";

export const dynamicParams = false;

// The programmatic grid: every applicable process × country pair.
export function generateStaticParams() {
  return processCountryPairs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; process: string }>;
}): Promise<Metadata> {
  const { country, process } = await params;
  const c = getCountry(country);
  const p = getProcess(process);
  if (!c || !p) return {};
  return {
    title: `${p.question} (${c.shortName})`,
    description: `${p.blurb} Work it out for any start date — ${p.offset} business days, skipping ${c.shortName} weekends and public holidays.`,
  };
}

export default async function ProcessCountryPage({
  params,
}: {
  params: Promise<{ country: string; process: string }>;
}) {
  const { country, process } = await params;
  const c = getCountry(country);
  const p = getProcess(process);
  if (!c || !p) notFound();
  if (!p.availableCountries.includes(c.slug)) notFound();

  // Deterministic worked example for the static HTML (crawlers + no-JS users).
  const example = addBusinessDays(BUILD_TODAY, p.offset, c);

  const faqs = [
    {
      q: `How many business days is ${p.shortName.toLowerCase()} in the ${c.shortName}?`,
      a: `${p.shortName} is typically ${p.offset} business day${p.offset === 1 ? "" : "s"}, skipping weekends and ${c.shortName} public holidays. ${p.caveat}`,
    },
    {
      q: `Do weekends and public holidays count?`,
      a: `No. ClearDate counts only working days — Saturdays, Sundays and ${c.shortName} nationwide public holidays are skipped. ${c.scopeNote}`,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(calculatorJsonLd(p, c)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqJsonLd(faqs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            breadcrumbJsonLd([
              { name: "Home", url: "/" },
              { name: c.name, url: `/${c.slug}` },
              { name: p.shortName, url: `/${c.slug}/${p.slug}` },
            ])
          ),
        }}
      />

      <p className="crumbs">
        <Link href="/">Home</Link> / {c.name} / {p.shortName}
      </p>

      <h1>
        {p.question} ({c.shortName})
      </h1>
      <p className="lead">{p.blurb}</p>

      <DeadlineCalculator
        country={{
          slug: c.slug,
          code: c.code,
          name: c.name,
          shortName: c.shortName,
          weekend: c.weekend,
          coverageYears: c.coverageYears,
          holidays: c.holidays,
        }}
        offset={p.offset}
        label={p.shortName}
      />

      {example.ok && (
        <p className="muted">
          Worked example: starting {formatLong(BUILD_TODAY)}, {p.offset} business
          day{p.offset === 1 ? "" : "s"} lands on{" "}
          <strong>{formatLong(example.result)}</strong>.
        </p>
      )}

      <div className="notice">{p.caveat}</div>

      <h2>How this works</h2>
      {p.explainer.map((para, i) => (
        <p key={i}>{para}</p>
      ))}

      <h2>What counts as a holiday here</h2>
      <p className="muted">{c.scopeNote}</p>

      <h2>FAQ</h2>
      {faqs.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}

      <h2>Other countries</h2>
      <ul className="cards">
        {p.availableCountries
          .filter((cc) => cc !== c.slug)
          .map((cc) => (
            <li className="card" key={cc}>
              <Link href={`/${cc}/${p.slug}`}>
                {p.question} ({getCountry(cc)?.shortName ?? cc})
              </Link>
            </li>
          ))}
      </ul>

      <p className="source">
        Holiday data source for {c.name}:{" "}
        <a href={c.sourceUrl} rel="nofollow noopener">
          {c.sourceUrl}
        </a>{" "}
        (verified {c.verifiedAt}). Coverage: {c.coverageYears[0]}
        {c.coverageYears[0] === c.coverageYears[1]
          ? ""
          : `–${c.coverageYears[1]}`}
        . This is a typical-timeframe planning tool, not legal or financial
        advice.
      </p>
    </>
  );
}
