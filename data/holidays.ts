// ClearDate — the holiday dataset. THIS IS THE MOAT.
//
// Business-day maths is trivial; correct, jurisdiction-specific public-holiday
// data is the hard, valuable part. Everything else in the product sits on top
// of this file. It is fully OFFLINE — no runtime API call, no external service.
//
// HONESTY / DATA-INTEGRITY RULES (enforced; see assertions at the bottom):
//   * Every country carries a `coverageYears` range. We MUST NOT answer for a
//     date whose year falls outside the data we actually hold — the engine
//     returns an `outOfRange` result instead of silently guessing. Never imply
//     coverage we don't have.
//   * Holiday lists are nationwide public/bank holidays only. Where holidays are
//     regional (e.g. US state holidays, England-vs-Scotland bank holidays), we
//     deliberately scope to the nationwide set and SAY SO in the UI. We never
//     fabricate a holiday or a date.
//   * Each holiday date is ISO `YYYY-MM-DD`. Observed/substitute days (when a
//     holiday falls on a weekend) are encoded as the ACTUAL observed date, which
//     is what matters for business-day counting.
//
// Sources are recorded per country in `sourceUrl` and dated in `verifiedAt`.
// Re-verify against the official source before extending coverage years.

export type Country = {
  /** Stable ISO-3166 alpha-2 slug, lower-cased. URLs depend on this — never rename. */
  slug: string;
  /** ISO-3166 alpha-2 code, upper-cased. */
  code: string;
  name: string;
  /** Demonym/adjective for copy, e.g. "UK", "US". */
  shortName: string;
  /** Days treated as the weekend (0 = Sunday … 6 = Saturday). */
  weekend: number[];
  /** Inclusive [from, to] years for which the holiday data is real & verified. */
  coverageYears: [number, number];
  /** Scope note shown in the UI — what this list does and does NOT include. */
  scopeNote: string;
  /** Official source the dates were checked against. */
  sourceUrl: string;
  /** ISO date this country's data was last verified against the source. */
  verifiedAt: string;
  /** Nationwide public/bank holidays, ISO date -> human name. Observed dates. */
  holidays: Record<string, string>;
};

export const COUNTRIES: Country[] = [
  {
    slug: "uk",
    code: "GB",
    name: "United Kingdom",
    shortName: "UK",
    weekend: [0, 6],
    coverageYears: [2026, 2026],
    scopeNote:
      "England & Wales bank holidays. Scotland and Northern Ireland have some different bank holidays — we scope to England & Wales and say so rather than guess your region.",
    sourceUrl: "https://www.gov.uk/bank-holidays",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-04-03": "Good Friday",
      "2026-04-06": "Easter Monday",
      "2026-05-04": "Early May bank holiday",
      "2026-05-25": "Spring bank holiday",
      "2026-08-31": "Summer bank holiday",
      "2026-12-25": "Christmas Day",
      "2026-12-28": "Boxing Day (substitute day)",
    },
  },
  {
    slug: "us",
    code: "US",
    name: "United States",
    shortName: "US",
    weekend: [0, 6],
    coverageYears: [2026, 2026],
    scopeNote:
      "US federal holidays only. Individual states and private employers may observe additional holidays — we scope to the nationwide federal set and say so.",
    sourceUrl:
      "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-01-19": "Birthday of Martin Luther King, Jr.",
      "2026-02-16": "Washington’s Birthday",
      "2026-05-25": "Memorial Day",
      "2026-06-19": "Juneteenth National Independence Day",
      "2026-07-03": "Independence Day (observed)",
      "2026-09-07": "Labor Day",
      "2026-10-12": "Columbus Day",
      "2026-11-11": "Veterans Day",
      "2026-11-26": "Thanksgiving Day",
      "2026-12-25": "Christmas Day",
    },
  },
  {
    slug: "ie",
    code: "IE",
    name: "Ireland",
    shortName: "Irish",
    weekend: [0, 6],
    coverageYears: [2026, 2026],
    scopeNote:
      "Republic of Ireland public holidays (nationwide). Not to be confused with Northern Ireland (UK).",
    sourceUrl: "https://www.gov.ie/en/publication/bc1d6-public-holidays/",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-02-02": "St Brigid’s Day",
      "2026-03-17": "St Patrick’s Day",
      "2026-04-06": "Easter Monday",
      "2026-05-04": "May Day",
      "2026-06-01": "June bank holiday",
      "2026-08-03": "August bank holiday",
      "2026-10-26": "October bank holiday",
      "2026-12-25": "Christmas Day",
      "2026-12-28": "St Stephen’s Day (substitute day)",
    },
  },
];

export const COUNTRY_SLUGS = COUNTRIES.map((c) => c.slug);

export function getCountry(slug: string): Country | undefined {
  return COUNTRIES.find((c) => c.slug === slug);
}

// --- Build-time data-integrity guard (honesty enforced at compile/build) ------
// Throws if the dataset drifts into an unsafe shape. Mirrors WashList's posture:
// integrity is checked at build, not hoped for at runtime.
const ISO = /^\d{4}-\d{2}-\d{2}$/;
for (const c of COUNTRIES) {
  if (c.slug !== c.slug.toLowerCase()) {
    throw new Error(`Country slug must be lower-case: ${c.slug}`);
  }
  if (!c.sourceUrl || !c.verifiedAt) {
    throw new Error(`Country ${c.slug} is missing a source/verifiedAt.`);
  }
  const [from, to] = c.coverageYears;
  if (from > to) {
    throw new Error(`Country ${c.slug} has an inverted coverage range.`);
  }
  for (const [date, name] of Object.entries(c.holidays)) {
    if (!ISO.test(date)) {
      throw new Error(`Country ${c.slug} has a non-ISO holiday date: ${date}`);
    }
    const year = Number(date.slice(0, 4));
    if (year < from || year > to) {
      throw new Error(
        `Country ${c.slug} holiday ${date} (${name}) is outside its declared coverage ${from}-${to}.`
      );
    }
  }
}
