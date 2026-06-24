// ClearDate — the holiday dataset. THIS IS THE MOAT.
//
// "Is It a Holiday?" — answer-first, sub-national, institution-aware holiday
// data. Correct, jurisdiction-specific public-holiday data is the hard, valuable
// part; everything else sits on top of this file. It is fully OFFLINE — no
// runtime API call, no external service.
//
// THREE-LEVEL HIERARCHY (each level is a Scope):
//   * Country      — e.g. `us`, `uk` (top entity; a national/federal answer).
//   * Subdivision  — e.g. `us-ca` (a state/province, its own holiday set).
//   * Institution  — e.g. `us-ca-bank`, `us-ca-court` (bank/court/school/
//     government/public closures, which genuinely DIFFER within one region).
// A Scope is a Scope at every level — same record shape, same honesty contract.
//
// HONESTY / DATA-INTEGRITY RULES (enforced; see assertions at the bottom):
//   * Every scope carries a `coverageYears` range. We MUST NOT answer for a date
//     whose year falls outside the data we actually hold — the engine returns an
//     `outOfRange` result instead of silently guessing. Never imply coverage we
//     don't have.
//   * Each scope declares EXACTLY what it includes and excludes (`scopeNote`).
//     Where holidays are regional or institution-specific, we scope to a declared
//     set and SAY SO. We never fabricate a holiday or a date, and we never assert
//     an institution closure we can't source.
//   * Each holiday date is ISO `YYYY-MM-DD`. Observed/substitute days (when a
//     holiday falls on a weekend) are encoded as the ACTUAL observed date.
//   * Source/institution coherence: a scope's `sourceUrl` and `institution` must
//     be consistent (the guard rejects a `court` scope citing a bank source).
//
// Sources are recorded per scope in `sourceUrl` and dated in `verifiedAt`.
// Re-verify against the official source before extending coverage years.
//
// VERIFICATION LOG:
//   * UK (England & Wales / Scotland / Northern Ireland): gov.uk/bank-holidays,
//     2026 + 2027 — verified 2026-06-20.
//   * US federal: opm.gov, 2026 + 2027 — verified 2026-06-20 (re-confirmed
//     2026-06-24 for the pivot).
//   * Ireland: gov.ie, 2026 + 2027 — verified 2026-06-20.
//   * Canada federal: canada.ca, 2026 + 2027 — verified 2026-06-20.
//   * Australia (nationwide-common): fairwork.gov.au, 2026 + 2027 — 2026-06-20.
//   * Germany (nationwide / bundeseinheitlich): bmi.bund.de, 2026 + 2027 —
//     verified 2026-06-20.
//   * California institutions (bank / court / state government): Federal Reserve
//     holiday schedule, California Judicial Branch + county superior-court pages,
//     and CalHR / Gov. Code §19853 — verified 2026-06-24. NOTE: official CA 2027
//     calendars for the STATE and the statewide courts page are not yet published;
//     CA-court 2027 is corroborated by two official county courts, CA-state 2027
//     is statute-derived (§19853). Re-verify CA-state 2027 against DGS SPC2027.pdf
//     when it posts (late 2026). See research/cleardate-ca-holiday-calendars/.

/** The institution a scope's closures apply to. `public` = general public/bank-
 * holiday set; the others are institution-specific closure calendars. */
export type Institution =
  | "public"
  | "bank"
  | "court"
  | "school"
  | "government";

export type Scope = {
  /** Stable slug, lower-cased. URLs depend on this — never rename. */
  slug: string;
  /** ISO-3166 code (alpha-2, or a region-qualified code for sub-national scopes). */
  code: string;
  name: string;
  /** Demonym/adjective for copy, e.g. "UK", "California". */
  shortName: string;
  /** The country slug this scope rolls up to (the country scope's own slug for a country). */
  countrySlug: string;
  /** ISO-3166-2 subdivision code where applicable, e.g. "US-CA". */
  subdivisionCode?: string;
  /** Which institution this closure set is for. Country/subdivision public sets use "public". */
  institution: Institution;
  /** Hierarchy level — derived from the shape, declared for clarity + the guard. */
  level: "country" | "subdivision" | "institution";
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
  /** Closures for this scope, ISO date -> human name. Observed dates. */
  holidays: Record<string, string>;
};

/**
 * Back-compat alias. The engine and tests historically typed against `Country`;
 * a Scope IS a country-shaped record at every level, so the alias keeps the pure
 * engine signature untouched (it only ever reads weekend/coverageYears/holidays).
 */
export type Country = Scope;

export const SCOPES: Scope[] = [
  // ===========================================================================
  // UNITED KINGDOM
  // ===========================================================================
  {
    slug: "uk",
    code: "GB-EAW",
    name: "United Kingdom (England & Wales)",
    shortName: "England & Wales",
    countrySlug: "uk",
    institution: "public",
    level: "country",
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
    countrySlug: "uk",
    subdivisionCode: "GB-SCT",
    institution: "public",
    level: "subdivision",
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
    countrySlug: "uk",
    subdivisionCode: "GB-NIR",
    institution: "public",
    level: "subdivision",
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
  // ===========================================================================
  // UNITED STATES
  // ===========================================================================
  {
    slug: "us",
    code: "US",
    name: "United States",
    shortName: "US",
    countrySlug: "us",
    institution: "public",
    level: "country",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "US federal holidays only (per OPM / 5 U.S.C. §6103), observed dates. Individual states, banks, courts and private employers observe different sets — see the California pages for state-, bank- and court-specific closures. We scope to the nationwide federal set and say so.",
    sourceUrl:
      "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/",
    verifiedAt: "2026-06-24",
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
    slug: "us-california",
    code: "US-CA",
    name: "California",
    shortName: "California",
    countrySlug: "us",
    subdivisionCode: "US-CA",
    institution: "public",
    level: "subdivision",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "California state public holidays (the state-employee holiday set per CalHR / Gov. Code §19853). California adds César Chávez Day (31 March, also styled “Farmworkers Day”) and the Day after Thanksgiving, and does NOT observe Columbus Day. California does NOT shift a Saturday holiday to the Friday (employees receive holiday credit instead, offices stay open) — except Veterans Day. For bank, court or US-federal closures in California, see the dedicated pages — they differ. Re-verify CA 2027 against the DGS calendar when published.",
    sourceUrl:
      "https://www.calhr.ca.gov/about-calhr/divisions-programs/personnel-management/leave-benefits/state-holidays/",
    verifiedAt: "2026-06-24",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-01-19": "Martin Luther King Jr. Day",
      "2026-02-16": "Presidents’ Day (Washington’s Birthday)",
      "2026-03-31": "César Chávez Day",
      "2026-05-25": "Memorial Day",
      "2026-09-07": "Labor Day",
      "2026-11-11": "Veterans Day",
      "2026-11-26": "Thanksgiving Day",
      "2026-11-27": "Day after Thanksgiving",
      "2026-12-25": "Christmas Day",
      "2027-01-01": "New Year’s Day",
      "2027-01-18": "Martin Luther King Jr. Day",
      "2027-02-15": "Presidents’ Day (Washington’s Birthday)",
      "2027-03-31": "César Chávez Day",
      "2027-05-31": "Memorial Day",
      "2027-07-05": "Independence Day (observed)",
      "2027-09-06": "Labor Day",
      "2027-11-11": "Veterans Day",
      "2027-11-25": "Thanksgiving Day",
      "2027-11-26": "Day after Thanksgiving",
      "2027-12-25": "Christmas Day",
    },
  },
  {
    slug: "us-california-bank",
    code: "US-CA",
    name: "California — banks",
    shortName: "California banks",
    countrySlug: "us",
    subdivisionCode: "US-CA",
    institution: "bank",
    level: "institution",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "Banks in California follow the Federal Reserve Bank holiday schedule — the 11 federal holidays, but a Saturday holiday yields NO substitute closure (banks are already closed on Saturdays), while a Sunday holiday shifts to the following Monday. This is the Reserve Bank schedule; an individual branch may vary slightly. NOT the same as US-federal-employee, CA-state or CA-court closures.",
    sourceUrl: "https://www.federalreserve.gov/aboutthefed/k8.htm",
    verifiedAt: "2026-06-24",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-01-19": "Birthday of Martin Luther King, Jr.",
      "2026-02-16": "Washington’s Birthday",
      "2026-05-25": "Memorial Day",
      "2026-06-19": "Juneteenth National Independence Day",
      "2026-07-04": "Independence Day",
      "2026-09-07": "Labor Day",
      "2026-10-12": "Columbus Day",
      "2026-11-11": "Veterans Day",
      "2026-11-26": "Thanksgiving Day",
      "2026-12-25": "Christmas Day",
      "2027-01-01": "New Year’s Day",
      "2027-01-18": "Birthday of Martin Luther King, Jr.",
      "2027-02-15": "Washington’s Birthday",
      "2027-05-31": "Memorial Day",
      "2027-06-19": "Juneteenth National Independence Day",
      "2027-07-05": "Independence Day (observed)",
      "2027-09-06": "Labor Day",
      "2027-10-11": "Columbus Day",
      "2027-11-11": "Veterans Day",
      "2027-11-25": "Thanksgiving Day",
      "2027-12-25": "Christmas Day",
    },
  },
  {
    slug: "us-california-court",
    code: "US-CA",
    name: "California — courts",
    shortName: "California courts",
    countrySlug: "us",
    subdivisionCode: "US-CA",
    institution: "court",
    level: "institution",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "California state-court judicial holidays per Code of Civil Procedure §135 and Cal. Rules of Court rule 1.11 (Saturday holiday → preceding Friday, Sunday → following Monday). Courts add Lincoln’s Birthday (12 Feb) and Native American Day (4th Friday in September) on top of the state set. Individual superior courts may close on additional local days — check your specific court. NOT federal courts; NOT bank or CA-state-office closures.",
    sourceUrl: "https://courts.ca.gov/about/court-holidays",
    verifiedAt: "2026-06-24",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-01-19": "Martin Luther King, Jr. Day",
      "2026-02-12": "Lincoln’s Birthday",
      "2026-02-16": "Presidents’ Day (Washington’s Birthday)",
      "2026-03-31": "César Chávez Day",
      "2026-05-25": "Memorial Day",
      "2026-06-19": "Juneteenth",
      "2026-07-03": "Independence Day (observed)",
      "2026-09-07": "Labor Day",
      "2026-09-25": "Native American Day",
      "2026-11-11": "Veterans Day",
      "2026-11-26": "Thanksgiving Day",
      "2026-11-27": "Day after Thanksgiving",
      "2026-12-25": "Christmas Day",
      "2027-01-01": "New Year’s Day",
      "2027-01-18": "Martin Luther King, Jr. Day",
      "2027-02-12": "Lincoln’s Birthday",
      "2027-02-15": "Presidents’ Day (Washington’s Birthday)",
      "2027-03-31": "César Chávez Day",
      "2027-05-31": "Memorial Day",
      "2027-06-18": "Juneteenth (observed)",
      "2027-07-05": "Independence Day (observed)",
      "2027-09-06": "Labor Day",
      "2027-09-24": "Native American Day",
      "2027-11-11": "Veterans Day",
      "2027-11-25": "Thanksgiving Day",
      "2027-11-26": "Day after Thanksgiving",
      "2027-12-24": "Christmas Day (observed)",
    },
  },
  {
    slug: "us-california-government",
    code: "US-CA",
    name: "California — state government",
    shortName: "California state offices",
    countrySlug: "us",
    subdivisionCode: "US-CA",
    institution: "government",
    level: "institution",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "California state-government office closures (state-employee holidays per CalHR / Gov. Code §19853). Adds César Chávez Day (31 March) and the Day after Thanksgiving; does NOT observe Columbus Day. A Saturday holiday does NOT close offices (employees get holiday credit) — except Veterans Day, which shifts to the Friday; a Sunday holiday shifts to the following Monday. NOT the same as bank, court or US-federal closures. CA 2027 is statute-derived pending the official DGS 2027 calendar.",
    sourceUrl:
      "https://www.calhr.ca.gov/about-calhr/divisions-programs/personnel-management/leave-benefits/state-holidays/",
    verifiedAt: "2026-06-24",
    holidays: {
      "2026-01-01": "New Year’s Day",
      "2026-01-19": "Martin Luther King Jr. Day",
      "2026-02-16": "Presidents’ Day (Washington’s Birthday)",
      "2026-03-31": "César Chávez Day",
      "2026-05-25": "Memorial Day",
      "2026-09-07": "Labor Day",
      "2026-11-11": "Veterans Day",
      "2026-11-26": "Thanksgiving Day",
      "2026-11-27": "Day after Thanksgiving",
      "2026-12-25": "Christmas Day",
      "2027-01-01": "New Year’s Day",
      "2027-01-18": "Martin Luther King Jr. Day",
      "2027-02-15": "Presidents’ Day (Washington’s Birthday)",
      "2027-03-31": "César Chávez Day",
      "2027-05-31": "Memorial Day",
      "2027-07-05": "Independence Day (observed)",
      "2027-09-06": "Labor Day",
      "2027-11-11": "Veterans Day",
      "2027-11-25": "Thanksgiving Day",
      "2027-11-26": "Day after Thanksgiving",
      "2027-12-25": "Christmas Day",
    },
  },
  // ===========================================================================
  // IRELAND
  // ===========================================================================
  {
    slug: "ie",
    code: "IE",
    name: "Ireland",
    shortName: "Ireland",
    countrySlug: "ie",
    institution: "public",
    level: "country",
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
  // ===========================================================================
  // CANADA
  // ===========================================================================
  {
    slug: "ca",
    code: "CA",
    name: "Canada",
    shortName: "Canada (federal)",
    countrySlug: "ca",
    institution: "public",
    level: "country",
    weekend: [0, 6],
    coverageYears: [2026, 2027],
    scopeNote:
      "Canadian FEDERAL statutory holidays (Canada Labour Code, federally regulated workplaces) plus the federal public-service days Easter Monday and Boxing Day. Provinces and territories set their own statutory holidays which differ (e.g. Family Day, Civic Holiday, Saint-Jean-Baptiste in Quebec) and are NOT included. Dates that fall on a weekend are shown on the federal substitute working day.",
    sourceUrl:
      "https://www.canada.ca/en/revenue-agency/services/tax/public-holidays.html",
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
  // ===========================================================================
  // AUSTRALIA
  // ===========================================================================
  {
    slug: "au",
    code: "AU",
    name: "Australia",
    shortName: "Australia (national)",
    countrySlug: "au",
    institution: "public",
    level: "country",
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
  // ===========================================================================
  // GERMANY
  // ===========================================================================
  {
    slug: "de",
    code: "DE",
    name: "Germany",
    shortName: "Germany (nationwide)",
    countrySlug: "de",
    institution: "public",
    level: "country",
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

// --- Derived indexes ---------------------------------------------------------

export const SCOPE_SLUGS = SCOPES.map((s) => s.slug);

export function getScope(slug: string): Scope | undefined {
  return SCOPES.find((s) => s.slug === slug);
}

/** Country-level scopes (the top of each hierarchy). */
export const COUNTRY_SCOPES = SCOPES.filter((s) => s.level === "country");

/** All distinct country slugs, in declared order. */
export const COUNTRY_SLUGS = COUNTRY_SCOPES.map((s) => s.slug);

/** The country scope for a given country slug. */
export function getCountryScope(countrySlug: string): Scope | undefined {
  return SCOPES.find(
    (s) => s.level === "country" && s.countrySlug === countrySlug
  );
}

/** Subdivisions (states/provinces) under a country — institution-`public` level-2 scopes. */
export function subdivisionsOf(countrySlug: string): Scope[] {
  return SCOPES.filter(
    (s) => s.level === "subdivision" && s.countrySlug === countrySlug
  );
}

/** Institution scopes for a subdivision (by its subdivisionCode), e.g. all of California's. */
export function institutionsOf(subdivisionCode: string): Scope[] {
  return SCOPES.filter(
    (s) => s.level === "institution" && s.subdivisionCode === subdivisionCode
  );
}

// --- URL <-> scope mapping ----------------------------------------------------
// URLs are /<country>/<subdivision>/<institution>. Stored slugs carry the full
// prefix (e.g. "us-california", "us-california-bank") so they're globally unique
// and stable; the helpers below translate between URL segments and those slugs.

/** The last URL segment for a subdivision scope, e.g. "us-california" -> "california". */
export function subdivisionSegment(scope: Scope): string {
  return scope.slug.slice(scope.countrySlug.length + 1);
}

/** The institution URL segment for an institution scope, e.g.
 * "us-california-bank" -> "bank". */
export function institutionSegment(scope: Scope): string {
  return scope.institution;
}

/** Resolve a subdivision scope from a country slug + the subdivision URL segment. */
export function getSubdivision(
  countrySlug: string,
  segment: string
): Scope | undefined {
  return SCOPES.find(
    (s) =>
      s.level === "subdivision" &&
      s.countrySlug === countrySlug &&
      subdivisionSegment(s) === segment
  );
}

/** Resolve an institution scope from country + subdivision segment + institution segment. */
export function getInstitution(
  countrySlug: string,
  subSegment: string,
  inst: string
): Scope | undefined {
  const sub = getSubdivision(countrySlug, subSegment);
  if (!sub) return undefined;
  return SCOPES.find(
    (s) =>
      s.level === "institution" &&
      s.subdivisionCode === sub.subdivisionCode &&
      s.institution === inst
  );
}

/** Every /<country>/<subdivision> param pair we hold data for. */
export function subdivisionParams(): { country: string; subdivision: string }[] {
  return SCOPES.filter((s) => s.level === "subdivision").map((s) => ({
    country: s.countrySlug,
    subdivision: subdivisionSegment(s),
  }));
}

/** Every /<country>/<subdivision>/<institution> param triple we hold data for. */
export function institutionParams(): {
  country: string;
  subdivision: string;
  institution: string;
}[] {
  const out: { country: string; subdivision: string; institution: string }[] = [];
  for (const s of SCOPES) {
    if (s.level !== "institution" || !s.subdivisionCode) continue;
    const sub = SCOPES.find(
      (x) => x.level === "subdivision" && x.subdivisionCode === s.subdivisionCode
    );
    if (!sub) continue;
    out.push({
      country: s.countrySlug,
      subdivision: subdivisionSegment(sub),
      institution: s.institution,
    });
  }
  return out;
}

// --- Back-compat shims (the old API surface, kept so existing imports work) ---
/** @deprecated use SCOPES */
export const COUNTRIES: Scope[] = SCOPES;
/** @deprecated use getScope */
export function getCountry(slug: string): Scope | undefined {
  return getScope(slug);
}

/**
 * The most recent `verifiedAt` ISO date across the whole dataset. Used to anchor
 * site-wide freshness signals (e.g. `dateModified` in JSON-LD, sitemap
 * `lastModified`) to REAL data-verification dates rather than the build clock —
 * so a no-content rebuild never churns freshness or misleads crawlers. Derived
 * from the data, so it can never drift from what the pages actually hold.
 */
export const LATEST_VERIFIED_AT: string = SCOPES.reduce(
  (latest, s) => (s.verifiedAt > latest ? s.verifiedAt : latest),
  SCOPES[0]?.verifiedAt ?? ""
);

// --- Build-time data-integrity guard (honesty enforced at compile/build) ------
// Throws if the dataset drifts into an unsafe shape. Integrity is checked at
// build, not hoped for at runtime.
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_INSTITUTIONS: Institution[] = [
  "public",
  "bank",
  "court",
  "school",
  "government",
];
// ISO-3166-2 form: 2-letter country, hyphen, 1–3 alphanumerics (e.g. US-CA, GB-SCT).
const ISO_3166_2 = /^[A-Z]{2}-[A-Z0-9]{1,3}$/;
// Source-host fragments that betray the institution of a scope, used for a light
// source/institution coherence check (catches a court scope citing a bank URL).
const BANK_SOURCE_HINT = "federalreserve.gov";
const COURT_SOURCE_HINT = "courts.ca.gov";

const seenSlugs = new Set<string>();
for (const s of SCOPES) {
  if (s.slug !== s.slug.toLowerCase()) {
    throw new Error(`Scope slug must be lower-case: ${s.slug}`);
  }
  if (seenSlugs.has(s.slug)) {
    throw new Error(`Duplicate scope slug: ${s.slug}`);
  }
  seenSlugs.add(s.slug);
  if (!s.sourceUrl || !s.verifiedAt) {
    throw new Error(`Scope ${s.slug} is missing a source/verifiedAt.`);
  }
  if (!ISO.test(s.verifiedAt)) {
    throw new Error(`Scope ${s.slug} has a non-ISO verifiedAt: ${s.verifiedAt}`);
  }
  if (!s.sourceUrl.startsWith("https://")) {
    throw new Error(`Scope ${s.slug} source must be an https URL: ${s.sourceUrl}`);
  }
  if (!ALLOWED_INSTITUTIONS.includes(s.institution)) {
    throw new Error(`Scope ${s.slug} has an unknown institution: ${s.institution}`);
  }
  if (!["country", "subdivision", "institution"].includes(s.level)) {
    throw new Error(`Scope ${s.slug} has an unknown level: ${s.level}`);
  }
  // Country-level scopes must be their own country root.
  if (s.level === "country" && s.countrySlug !== s.slug) {
    throw new Error(
      `Country scope ${s.slug} must have countrySlug === slug (got ${s.countrySlug}).`
    );
  }
  // Every scope's countrySlug must resolve to a real country scope.
  if (!SCOPES.some((c) => c.level === "country" && c.countrySlug === s.countrySlug)) {
    throw new Error(`Scope ${s.slug} references unknown country: ${s.countrySlug}`);
  }
  // Subdivision code (where present) must be a valid ISO-3166-2 form.
  if (s.subdivisionCode && !ISO_3166_2.test(s.subdivisionCode)) {
    throw new Error(
      `Scope ${s.slug} has a malformed subdivisionCode: ${s.subdivisionCode}`
    );
  }
  // Institution-level scopes must carry a subdivisionCode and a non-public institution.
  if (s.level === "institution") {
    if (!s.subdivisionCode) {
      throw new Error(`Institution scope ${s.slug} must declare a subdivisionCode.`);
    }
    if (s.institution === "public") {
      throw new Error(
        `Institution scope ${s.slug} must have a non-public institution.`
      );
    }
  }
  // Source/institution coherence: don't let a court scope cite a bank source, etc.
  if (s.institution === "bank" && s.sourceUrl.includes(COURT_SOURCE_HINT)) {
    throw new Error(`Bank scope ${s.slug} cites a court source: ${s.sourceUrl}`);
  }
  if (s.institution === "court" && s.sourceUrl.includes(BANK_SOURCE_HINT)) {
    throw new Error(`Court scope ${s.slug} cites a bank source: ${s.sourceUrl}`);
  }
  const [from, to] = s.coverageYears;
  if (from > to) {
    throw new Error(`Scope ${s.slug} has an inverted coverage range.`);
  }
  if (Object.keys(s.holidays).length === 0) {
    throw new Error(`Scope ${s.slug} has no holidays — refuse empty datasets.`);
  }
  // Every declared coverage year must actually carry at least one holiday, so we
  // never silently claim a year of coverage with no verified data behind it.
  for (let y = from; y <= to; y++) {
    const hasYear = Object.keys(s.holidays).some(
      (d) => Number(d.slice(0, 4)) === y
    );
    if (!hasYear) {
      throw new Error(
        `Scope ${s.slug} declares coverage year ${y} but holds no holiday data for it.`
      );
    }
  }
  for (const [date, name] of Object.entries(s.holidays)) {
    if (!ISO.test(date)) {
      throw new Error(`Scope ${s.slug} has a non-ISO holiday date: ${date}`);
    }
    // Reject impossible calendar dates (e.g. 2026-13-40) that pass the regex.
    const [yy, mm, dd] = date.split("-").map(Number);
    const reconstructed = new Date(Date.UTC(yy, mm - 1, dd));
    if (
      reconstructed.getUTCFullYear() !== yy ||
      reconstructed.getUTCMonth() !== mm - 1 ||
      reconstructed.getUTCDate() !== dd
    ) {
      throw new Error(`Scope ${s.slug} has an invalid calendar date: ${date}`);
    }
    if (!name || !name.trim()) {
      throw new Error(`Scope ${s.slug} holiday ${date} has an empty name.`);
    }
    const year = Number(date.slice(0, 4));
    if (year < from || year > to) {
      throw new Error(
        `Scope ${s.slug} holiday ${date} (${name}) is outside its declared coverage ${from}-${to}.`
      );
    }
  }
}
