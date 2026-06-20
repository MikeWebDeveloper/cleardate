import type { Metadata } from "next";
import Link from "next/link";
import { COUNTRIES } from "@/data/holidays";
import { PROCESSES } from "@/data/processes";
import { SITE } from "@/lib/site";

// Relative canonical resolves against metadataBase (env-driven origin in the
// root layout), so it's correct the moment Mike sets NEXT_PUBLIC_SITE_URL.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: "/",
    siteName: SITE.name,
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <h1>{SITE.tagline}</h1>
      <p className="lead">{SITE.description}</p>

      <p className="muted">
        ClearDate counts the days for you against a verified, offline
        public-holiday dataset — and shows its working: the exact weekends and
        holidays it skipped, or for calendar-day deadlines, whether the date
        lands on a non-working day. It is honest about which deadlines are{" "}
        <strong>business days</strong>, which are <strong>calendar days</strong>,
        and which are only an <strong>estimate</strong> (a published typical
        timeframe, not a fixed deadline).
      </p>

      <h2>Common deadlines</h2>
      <ul className="cards">
        {PROCESSES.map((p) => (
          <li className="card" key={p.slug}>
            <div className="card-top">
              <Link href={`/${p.availableCountries[0]}/${p.slug}`}>
                {p.question}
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
            <p className="muted">
              Available for:{" "}
              {p.availableCountries
                .map((c) => COUNTRIES.find((x) => x.slug === c)?.shortName ?? c)
                .join(", ")}
            </p>
          </li>
        ))}
      </ul>

      <h2>Scopes we cover</h2>
      <p className="muted">
        Each scope is a separately verified holiday list. Sub-national scopes
        (e.g. Scotland vs England &amp; Wales) are split out so we never imply
        precision we don&apos;t have.
      </p>
      <ul className="cards">
        {COUNTRIES.map((c) => (
          <li className="card" key={c.slug}>
            <strong>{c.name}</strong>
            <p>
              {Object.keys(c.holidays).length} verified public holidays across{" "}
              {c.coverageYears[0]}
              {c.coverageYears[0] === c.coverageYears[1]
                ? ""
                : `–${c.coverageYears[1]}`}
              . Source:{" "}
              <a href={c.sourceUrl} rel="nofollow noopener">
                official
              </a>{" "}
              (verified {c.verifiedAt}).
            </p>
          </li>
        ))}
      </ul>

      <p className="muted source">
        ClearDate computes deadlines from a verified, offline public-holiday
        dataset and refuses to answer outside the years it actually holds, rather
        than guess. Figures are typical timeframes for planning, not guarantees or
        legal/financial advice.
      </p>
    </>
  );
}
