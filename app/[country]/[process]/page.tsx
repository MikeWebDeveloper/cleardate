import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCountry } from "@/data/holidays";
import { getProcess, processCountryPairs } from "@/data/processes";
import { DeadlineCalculator } from "@/components/DeadlineCalculator";
import { addBusinessDays, addCalendarDays, formatLong } from "@/lib/businessDays";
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
  const dayWord = p.dayType === "calendar" ? "calendar" : "business";
  const mechanism = p.isEstimate
    ? `a rough estimate of about ${p.offset} calendar days — a typical timeframe, not a deadline or guarantee.`
    : p.dayType === "calendar"
      ? `${p.offset} calendar days — every day counts, with the next ${c.shortName} working day flagged.`
      : `${p.offset} business days, skipping ${c.shortName} weekends and public holidays.`;
  const path = `/${c.slug}/${p.slug}`;
  const title = p.isEstimate
    ? `${p.question} (${c.shortName}) — typical timeframe, not a deadline`
    : `${p.question} (${c.shortName})`;
  const description = p.isEstimate
    ? `${p.blurb} Estimate for any start date — ${mechanism}`
    : `${p.blurb} Work it out for any start date — ${mechanism} Counted in ${dayWord} days against verified ${c.shortName} holiday data.`;
  return {
    title,
    description,
    // Relative canonical/OG paths resolve against metadataBase (set in the root
    // layout from the env-driven origin), so they're correct once Mike sets
    // NEXT_PUBLIC_SITE_URL — no per-page hardcoded domain.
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

  const isCalendar = p.dayType === "calendar";
  const isEstimate = !!p.isEstimate;
  const dayWord = isCalendar ? "calendar" : "business";

  // Deterministic worked example for the static HTML (crawlers + no-JS users).
  const example = isCalendar
    ? addCalendarDays(BUILD_TODAY, p.offset, c)
    : addBusinessDays(BUILD_TODAY, p.offset, c);

  const faqs = [
    {
      q: isEstimate
        ? `Is ${p.shortName.toLowerCase().replace(" (estimate)", "")} a fixed deadline in ${c.shortName}?`
        : `How many ${dayWord} days is ${p.shortName.toLowerCase()} in ${c.shortName}?`,
      a: isEstimate
        ? `No. This is an ESTIMATE, not a deadline or guarantee — a published typical timeframe of about ${p.offset} calendar day${p.offset === 1 ? "" : "s"}. The actual time depends on processing and any checks, and can be longer. ${p.caveat}`
        : isCalendar
        ? `${p.shortName} is counted as ${p.offset} calendar day${p.offset === 1 ? "" : "s"} — every day counts, including weekends and ${c.shortName} public holidays. ${p.caveat}`
        : `${p.shortName} is typically ${p.offset} business day${p.offset === 1 ? "" : "s"}, skipping weekends and ${c.shortName} public holidays. ${p.caveat}`,
    },
    {
      q: `Do weekends and public holidays count?`,
      a: isEstimate
        ? `This is an estimate counted in plain CALENDAR days, so weekends and ${c.shortName} public holidays are included in the rough timeframe. We flag whether the estimated date is itself a working day, but it is only an estimate — not a guaranteed date. ${c.scopeNote}`
        : isCalendar
        ? `For this deadline, yes — it is measured in CALENDAR days, so weekends and ${c.shortName} public holidays still count toward it. We do flag whether the final date lands on a non-working day and show the next ${c.shortName} working day for planning. ${c.scopeNote}`
        : `No. ClearDate counts only working days — Saturdays, Sundays and ${c.shortName} nationwide public holidays are skipped. ${c.scopeNote}`,
    },
    {
      q: `Is this ${c.shortName} holiday data official?`,
      a: `Yes. ${c.scopeNote} It is verified against the official source (${c.sourceUrl}), last checked ${c.verifiedAt}, covering ${c.coverageYears[0]}${c.coverageYears[0] === c.coverageYears[1] ? "" : `–${c.coverageYears[1]}`}. Outside that range ClearDate refuses to answer rather than guess.`,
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
        dayType={p.dayType}
        isEstimate={isEstimate}
      />

      {example.ok && (
        <p className="muted">
          {isEstimate ? (
            <>
              Worked example: if processing started {formatLong(BUILD_TODAY)}, a
              typical ~{p.offset}-calendar-day estimate points to around{" "}
              <strong>{formatLong(example.result)}</strong> — an estimate, not a
              guaranteed date.
            </>
          ) : (
            <>
              Worked example: starting {formatLong(BUILD_TODAY)}, {p.offset}{" "}
              {dayWord} day{p.offset === 1 ? "" : "s"} lands on{" "}
              <strong>{formatLong(example.result)}</strong>
              {isCalendar &&
              "landsOnNonWorkingDay" in example &&
              example.landsOnNonWorkingDay
                ? ` (a non-working day; next ${c.shortName} working day: ${formatLong(example.nextWorkingDay)})`
                : ""}
              .
            </>
          )}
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
