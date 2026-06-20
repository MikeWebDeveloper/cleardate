// ClearDate — the holiday dataset. THIS IS THE MOAT.
//
// Business-day maths is trivial; correct, jurisdiction-specific public-holiday
// data is the hard, valuable part. Everything else in the product sits on top
// of this file. It is fully OFFLINE — no runtime API call, no external service.
//
// HONESTY / DATA-INTEGRITY RULES (enforced; see assertions at the bottom):
//   * Every country/scope carries a `coverageYears` range. We MUST NOT answer
//     for a date whose year falls outside the data we actually hold — the engine
//     returns an `outOfRange` result instead of silently guessing. Never imply
//     coverage we don't have.
//   * Holiday lists are nationwide/scope-wide public/bank holidays only. Where
//     holidays are regional (e.g. US state holidays, England-vs-Scotland bank
//     holidays, Australian state substitute days), we deliberately scope to a
//     declared set and SAY SO in the UI (`scopeNote`). We never fabricate a
//     holiday or a date.
//   * Each holiday date is ISO `YYYY-MM-DD`. Observed/substitute days (when a
//     holiday falls on a weekend) are encoded as the ACTUAL observed date, which
//     is what matters for business-day counting.
//
// Sources are recorded per scope in `sourceUrl` and dated in `verifiedAt`.
// Re-verify against the official source before extending coverage years.
//
// Every record below was verified against its official source on 2026-06-20:
//   * UK (England & Wales / Scotland / Northern Ireland): gov.uk/bank-holidays
//     (the machine-readable gov.uk/bank-holidays.json), 2026 + 2027.
//   * US federal: opm.gov, 2026 (2027 added per OPM published schedule).
//   * Ireland: gov.ie, 2026 + 2027.
//   * Canada federal: canada.ca (CRA + ESDC federal labour standards), 2026;
//     2027 derived from the official fixed-date / nth-weekday rules + the
//     published federal weekend-substitute rule.
//   * Australia (nationwide-common set): fairwork.gov.au, 2026 + 2027.
//   * Germany (nationwide / bundeseinheitlich set): bmi.bund.de, 2026 + 2027.

export type Country = {
  /** Stable slug, lower-cased. URLs depend on this — never rename. */
  slug: string;
  /** ISO-3166 code (alpha-2, or a region-qualified code for sub-national scopes). */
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
  /** ISO date this scope's data was last verified against the source. */
  verifiedAt: string;
  /** Nationwide/scope-wide public/bank holidays, ISO date -> human name. Observed dates. */
  holidays: Record<string, string>;
};

export const COUNTRIES: Country[] = [
  {
    slug: "uk",
    code: "GB-EAW",
    name: "United Kingdom (England & Wales)",
    shortName: "England & Wales",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "England & Wales bank holidays only. Scotland and Northern Ireland have different bank holidays — see the dedicated Scotland and Northern Ireland pages rather than assuming this list applies to your region.",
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
      "2027-01-01": "New Year’s Day",
      "2027-03-26": "Good Friday",
      "2027-03-29": "Easter Monday",
      "2027-05-03": "Early May bank holiday",
      "2027-05-31": "Spring bank holiday",
      "2027-08-30": "Summer bank holiday",
      "2027-12-27": "Christmas Day (substitute day)",
      "2027-12-28": "Boxing Day (substitute day)",
    },
  },
  {
    slug: "uk-scotland",
    code: "GB-SCT",
    name: "United Kingdom (Scotland)",
    shortName: "Scotland",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "Scotland bank holidays as published by gov.uk. Scotland differs from England & Wales (2nd January and St Andrew’s Day are bank holidays; there is no Easter Monday or August summer bank holiday on the same dates). Includes the one-off 2026 World Cup bank holiday currently listed by gov.uk. Local Scottish council/trades holidays are not nationwide and are not included.",
    sourceUrl: "https://www.gov.uk/bank-holidays",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-01-02": "2nd January",
      "2026-04-03": "Good Friday",
      "2026-05-04": "Early May bank holiday",
      "2026-05-25": "Spring bank holiday",
      "2026-06-15": "World Cup bank holiday",
      "2026-08-03": "Summer bank holiday",
      "2026-11-30": "St Andrew’s Day",
      "2026-12-25": "Christmas Day",
      "2026-12-28": "Boxing Day (substitute day)",
      "2027-01-01": "New Year’s Day",
      "2027-01-04": "2nd January (substitute day)",
      "2027-03-26": "Good Friday",
      "2027-05-03": "Early May bank holiday",
      "2027-05-31": "Spring bank holiday",
      "2027-08-02": "Summer bank holiday",
      "2027-11-30": "St Andrew’s Day",
      "2027-12-27": "Christmas Day (substitute day)",
      "2027-12-28": "Boxing Day (substitute day)",
    },
  },
  {
    slug: "uk-northern-ireland",
    code: "GB-NIR",
    name: "United Kingdom (Northern Ireland)",
    shortName: "Northern Ireland",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "Northern Ireland bank holidays as published by gov.uk. Differs from England & Wales by adding St Patrick’s Day (17 March) and the Battle of the Boyne / Orangemen’s Day (12 July). Not to be confused with the Republic of Ireland, which is a separate country with its own public holidays.",
    sourceUrl: "https://www.gov.uk/bank-holidays",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-03-17": "St Patrick’s Day",
      "2026-04-03": "Good Friday",
      "2026-04-06": "Easter Monday",
      "2026-05-04": "Early May bank holiday",
      "2026-05-25": "Spring bank holiday",
      "2026-07-13": "Battle of the Boyne (Orangemen’s Day) (substitute day)",
      "2026-08-31": "Summer bank holiday",
      "2026-12-25": "Christmas Day",
      "2026-12-28": "Boxing Day (substitute day)",
      "2027-01-01": "New Year’s Day",
      "2027-03-17": "St Patrick’s Day",
      "2027-03-26": "Good Friday",
      "2027-03-29": "Easter Monday",
      "2027-05-03": "Early May bank holiday",
      "2027-05-31": "Spring bank holiday",
      "2027-07-12": "Battle of the Boyne (Orangemen’s Day)",
      "2027-08-30": "Summer bank holiday",
      "2027-12-27": "Christmas Day (substitute day)",
      "2027-12-28": "Boxing Day (substitute day)",
    },
  },
  {
    slug: "us",
    code: "US",
    name: "United States",
    shortName: "US",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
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
      "2027-01-01": "New Year’s Day",
      "2027-01-18": "Birthday of Martin Luther King, Jr.",
      "2027-02-15": "Washington’s Birthday",
      "2027-05-31": "Memorial Day",
      "2027-06-18": "Juneteenth National Independence Day (observed)",
      "2027-07-05": "Independence Day (observed)",
      "2027-09-06": "Labor Day",
      "2027-10-11": "Columbus Day",
      "2027-11-11": "Veterans Day",
      "2027-11-25": "Thanksgiving Day",
      "2027-12-24": "Christmas Day (observed)",
      "2027-12-31": "New Year’s Day 2028 (observed)",
    },
  },
  {
    slug: "ie",
    code: "IE",
    name: "Ireland",
    shortName: "Irish",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "Republic of Ireland public holidays (nationwide). Not to be confused with Northern Ireland (UK), which is a separate scope.",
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
      "2027-01-01": "New Year’s Day",
      "2027-02-01": "St Brigid’s Day",
      "2027-03-17": "St Patrick’s Day",
      "2027-03-29": "Easter Monday",
      "2027-05-03": "May Day",
      "2027-06-07": "June bank holiday",
      "2027-08-02": "August bank holiday",
      "2027-10-25": "October bank holiday",
      "2027-12-27": "Christmas Day (substitute day)",
      "2027-12-28": "St Stephen’s Day (substitute day)",
    },
  },
  {
    slug: "ca",
    code: "CA",
    name: "Canada",
    shortName: "Canadian (federal)",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "Canadian FEDERAL statutory holidays (Canada Labour Code, federally regulated workplaces) plus the federal public-service days Easter Monday and Boxing Day. Provinces and territories set their own statutory holidays which differ (e.g. Family Day, Civic Holiday, Saint-Jean-Baptiste in Quebec) and are NOT included. Dates that fall on a weekend are shown on the federal substitute working day.",
    sourceUrl: "https://www.canada.ca/en/revenue-agency/services/tax/public-holidays.html",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-04-03": "Good Friday",
      "2026-04-06": "Easter Monday",
      "2026-05-18": "Victoria Day",
      "2026-07-01": "Canada Day",
      "2026-09-07": "Labour Day",
      "2026-09-30": "National Day for Truth and Reconciliation",
      "2026-10-12": "Thanksgiving Day",
      "2026-11-11": "Remembrance Day",
      "2026-12-25": "Christmas Day",
      "2026-12-28": "Boxing Day (substitute day)",
      "2027-01-01": "New Year’s Day",
      "2027-03-26": "Good Friday",
      "2027-03-29": "Easter Monday",
      "2027-05-24": "Victoria Day",
      "2027-07-01": "Canada Day",
      "2027-09-06": "Labour Day",
      "2027-09-30": "National Day for Truth and Reconciliation",
      "2027-10-11": "Thanksgiving Day",
      "2027-11-11": "Remembrance Day",
      "2027-12-27": "Christmas Day (substitute day)",
      "2027-12-28": "Boxing Day (substitute day)",
    },
  },
  {
    slug: "au",
    code: "AU",
    name: "Australia",
    shortName: "Australian (national)",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "The set of public holidays observed across ALL Australian states and territories (New Year’s Day, Australia Day, Good Friday, Easter Monday, Anzac Day, Christmas Day, Boxing Day). Australia has NO single national holiday list — each state/territory legislates its own, and when a holiday falls on a weekend the SUBSTITUTE Monday/Tuesday VARIES BY STATE. We therefore include only the dates that are holidays everywhere and do NOT add state-specific substitute days; check your state/territory for weekend substitutes and extra holidays (King’s Birthday, Labour Day, etc.).",
    sourceUrl:
      "https://www.fairwork.gov.au/employment-conditions/public-holidays",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-01-26": "Australia Day",
      "2026-04-03": "Good Friday",
      "2026-04-06": "Easter Monday",
      "2026-04-25": "Anzac Day",
      "2026-12-25": "Christmas Day",
      "2026-12-28": "Boxing Day (substitute day)",
      "2027-01-01": "New Year’s Day",
      "2027-01-26": "Australia Day",
      "2027-03-26": "Good Friday",
      "2027-03-29": "Easter Monday",
      "2027-12-27": "Christmas Day (substitute day)",
      "2027-12-28": "Boxing Day (substitute day)",
    },
  },
  {
    slug: "de",
    code: "DE",
    name: "Germany",
    shortName: "German (nationwide)",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "Germany’s nine nationwide (bundeseinheitlich) statutory holidays observed in all 16 federal states. Several states observe additional holidays (e.g. Heilige Drei Könige, Fronleichnam, Reformationstag, Allerheiligen) that are NOT included here. Germany does NOT move a holiday that falls on a weekend — there is no substitute day, so such a holiday is simply lost that year.",
    sourceUrl:
      "https://www.bmi.bund.de/DE/themen/verfassung/staatliche-symbole/nationale-feiertage/nationale-feiertage-artikel.html",
    verifiedAt: "2026-06-20",
    holidays: {
      "2026-01-01": "Neujahr (New Year’s Day)",
      "2026-04-03": "Karfreitag (Good Friday)",
      "2026-04-06": "Ostermontag (Easter Monday)",
      "2026-05-01": "Tag der Arbeit (Labour Day)",
      "2026-05-14": "Christi Himmelfahrt (Ascension Day)",
      "2026-05-25": "Pfingstmontag (Whit Monday)",
      "2026-10-03": "Tag der Deutschen Einheit (German Unity Day)",
      "2026-12-25": "1. Weihnachtstag (Christmas Day)",
      "2026-12-26": "2. Weihnachtstag (Boxing Day)",
      "2027-01-01": "Neujahr (New Year’s Day)",
      "2027-03-26": "Karfreitag (Good Friday)",
      "2027-03-29": "Ostermontag (Easter Monday)",
      "2027-05-01": "Tag der Arbeit (Labour Day)",
      "2027-05-06": "Christi Himmelfahrt (Ascension Day)",
      "2027-05-17": "Pfingstmontag (Whit Monday)",
      "2027-10-03": "Tag der Deutschen Einheit (German Unity Day)",
      "2027-12-25": "1. Weihnachtstag (Christmas Day)",
      "2027-12-26": "2. Weihnachtstag (Boxing Day)",
    },
  },
];

export const COUNTRY_SLUGS = COUNTRIES.map((c) => c.slug);

export function getCountry(slug: string): Country | undefined {
  return COUNTRIES.find((c) => c.slug === slug);
}

/**
 * The most recent `verifiedAt` ISO date across the whole dataset. Used to anchor
 * site-wide freshness signals (e.g. `dateModified` in JSON-LD, sitemap
 * `lastModified`) to REAL data-verification dates rather than the build clock —
 * so a no-content rebuild never churns freshness or misleads crawlers. Derived
 * from the data, so it can never drift from what the pages actually hold.
 */
export const LATEST_VERIFIED_AT: string = COUNTRIES.reduce(
  (latest, c) => (c.verifiedAt > latest ? c.verifiedAt : latest),
  COUNTRIES[0]?.verifiedAt ?? ""
);

// --- Build-time data-integrity guard (honesty enforced at compile/build) ------
// Throws if the dataset drifts into an unsafe shape. Integrity is checked at
// build, not hoped for at runtime.
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const seenSlugs = new Set<string>();
for (const c of COUNTRIES) {
  if (c.slug !== c.slug.toLowerCase()) {
    throw new Error(`Country slug must be lower-case: ${c.slug}`);
  }
  if (seenSlugs.has(c.slug)) {
    throw new Error(`Duplicate country slug: ${c.slug}`);
  }
  seenSlugs.add(c.slug);
  if (!c.sourceUrl || !c.verifiedAt) {
    throw new Error(`Country ${c.slug} is missing a source/verifiedAt.`);
  }
  if (!ISO.test(c.verifiedAt)) {
    throw new Error(`Country ${c.slug} has a non-ISO verifiedAt: ${c.verifiedAt}`);
  }
  if (!c.sourceUrl.startsWith("https://")) {
    throw new Error(`Country ${c.slug} source must be an https URL: ${c.sourceUrl}`);
  }
  const [from, to] = c.coverageYears;
  if (from > to) {
    throw new Error(`Country ${c.slug} has an inverted coverage range.`);
  }
  if (Object.keys(c.holidays).length === 0) {
    throw new Error(`Country ${c.slug} has no holidays — refuse empty datasets.`);
  }
  // Every declared coverage year must actually carry at least one holiday, so we
  // never silently claim a year of coverage with no verified data behind it.
  for (let y = from; y <= to; y++) {
    const hasYear = Object.keys(c.holidays).some(
      (d) => Number(d.slice(0, 4)) === y
    );
    if (!hasYear) {
      throw new Error(
        `Country ${c.slug} declares coverage year ${y} but holds no holiday data for it.`
      );
    }
  }
  for (const [date, name] of Object.entries(c.holidays)) {
    if (!ISO.test(date)) {
      throw new Error(`Country ${c.slug} has a non-ISO holiday date: ${date}`);
    }
    // Reject impossible calendar dates (e.g. 2026-13-40) that pass the regex.
    const [yy, mm, dd] = date.split("-").map(Number);
    const reconstructed = new Date(Date.UTC(yy, mm - 1, dd));
    if (
      reconstructed.getUTCFullYear() !== yy ||
      reconstructed.getUTCMonth() !== mm - 1 ||
      reconstructed.getUTCDate() !== dd
    ) {
      throw new Error(`Country ${c.slug} has an invalid calendar date: ${date}`);
    }
    if (!name || !name.trim()) {
      throw new Error(`Country ${c.slug} holiday ${date} has an empty name.`);
    }
    const year = Number(date.slice(0, 4));
    if (year < from || year > to) {
      throw new Error(
        `Country ${c.slug} holiday ${date} (${name}) is outside its declared coverage ${from}-${to}.`
      );
    }
  }
}
