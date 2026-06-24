import type { Metadata } from "next";
import Link from "next/link";
import {
  COUNTRY_SCOPES,
  SCOPES,
  subdivisionsOf,
  institutionsOf,
  subdivisionSegment,
} from "@/data/holidays";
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
  const totalHolidays = SCOPES.reduce(
    (n, s) => n + Object.keys(s.holidays).length,
    0
  );

  return (
    <>
      <h1>{SITE.tagline}</h1>
      <p className="lead">{SITE.description}</p>

      <p className="muted">
        ClearDate answers <strong>“is it a holiday?”</strong> straight away — by
        country, by state, and by <strong>institution</strong> (banks, courts and
        government offices keep different calendars). Every answer is a verified,
        sourced, dated calendar fact, and we refuse to answer outside the years we
        actually hold rather than guess.
      </p>

      <h2>Pick a country</h2>
      <ul className="cards">
        {COUNTRY_SCOPES.map((c) => {
          const subs = subdivisionsOf(c.countrySlug);
          return (
            <li className="card" key={c.slug}>
              <div className="card-top">
                <Link href={`/${c.slug}`}>
                  Is it a holiday in {c.shortName} today?
                </Link>
              </div>
              <p>
                {Object.keys(c.holidays).length} verified holidays,{" "}
                {c.coverageYears[0]}–{c.coverageYears[1]}.
                {subs.length > 0
                  ? ` ${subs.length} region${subs.length === 1 ? "" : "s"} with bank / court / government breakdowns.`
                  : ""}
              </p>
            </li>
          );
        })}
      </ul>

      <h2>Sub-national &amp; institution detail</h2>
      <p className="muted">
        Where it matters most — the long-tail Google answers unreliably — we split
        a region into its real institution calendars. A bank holiday is not a
        court holiday is not a state-office holiday.
      </p>
      <ul className="cards">
        {SCOPES.filter((s) => s.level === "subdivision").map((s) => {
          const insts = institutionsOf(s.subdivisionCode!);
          return (
            <li className="card" key={s.slug}>
              <div className="card-top">
                <Link href={`/${s.countrySlug}/${subdivisionSegment(s)}`}>
                  Is it a holiday in {s.shortName} today?
                </Link>
              </div>
              {insts.length > 0 ? (
                <p>
                  Institution calendars:{" "}
                  {insts.map((i, idx) => (
                    <span key={i.slug}>
                      {idx > 0 ? ", " : ""}
                      <Link
                        href={`/${s.countrySlug}/${subdivisionSegment(s)}/${i.institution}`}
                      >
                        {i.institution}
                      </Link>
                    </span>
                  ))}
                  .
                </p>
              ) : (
                <p>Public-holiday answer for {s.shortName}.</p>
              )}
            </li>
          );
        })}
      </ul>

      <p className="muted source">
        ClearDate holds {totalHolidays} verified holiday records across{" "}
        {SCOPES.length} scopes (countries, states and institutions), each checked
        against an official source and dated. Verified calendar facts for
        planning — not legal or financial advice.
      </p>
    </>
  );
}
