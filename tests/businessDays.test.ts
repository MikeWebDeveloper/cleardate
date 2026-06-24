import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addBusinessDays,
  addCalendarDays,
  countBusinessDays,
  isBusinessDay,
} from "../lib/businessDays.ts";
import {
  isHolidayOn,
  nextHolidayOnOrAfter,
  holidaysInYear,
  daysBetween,
} from "../lib/holidayLookup.ts";
import { resolveAnswer, scopeQuestion } from "../lib/answer.ts";
import {
  SCOPES,
  COUNTRY_SCOPES,
  getScope,
  getCountry,
  getCountryScope,
  getSubdivision,
  getInstitution,
  subdivisionsOf,
  institutionsOf,
  subdivisionParams,
  institutionParams,
  subdivisionSegment,
} from "../data/holidays.ts";

const UK = getScope("uk")!;
const US = getScope("us")!;
const SCOT = getScope("uk-scotland")!;
const NI = getScope("uk-northern-ireland")!;
const CA = getScope("ca")!;
const AU = getScope("au")!;
const DE = getScope("de")!;
const CAL = getScope("us-california")!;
const CAL_BANK = getScope("us-california-bank")!;
const CAL_COURT = getScope("us-california-court")!;
const CAL_GOV = getScope("us-california-government")!;

// ============================================================================
// Pure business-day engine (unchanged behaviour — must stay green post-pivot)
// ============================================================================

test("dataset loads the expected scopes", () => {
  assert.ok(UK, "UK scope present");
  assert.ok(US, "US scope present");
  assert.ok(CAL, "California scope present");
});

test("isBusinessDay: weekend is not a business day", () => {
  assert.equal(isBusinessDay("2026-06-20", UK), false); // Saturday
  assert.equal(isBusinessDay("2026-06-22", UK), true); // Monday
});

test("isBusinessDay: a public holiday is not a business day", () => {
  assert.equal(isBusinessDay("2026-12-25", UK), false);
});

test("addBusinessDays: simple offset skips the weekend", () => {
  const r = addBusinessDays("2026-06-18", 2, UK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-06-22");
    assert.equal(r.skippedWeekendDays, 2);
    assert.equal(r.skippedHolidays.length, 0);
  }
});

test("addBusinessDays: skips a public holiday and records it", () => {
  const r = addBusinessDays("2026-12-23", 2, UK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-12-29");
    assert.deepEqual(
      r.skippedHolidays.map((h) => h.date).sort(),
      ["2026-12-25", "2026-12-28"]
    );
    assert.equal(r.skippedWeekendDays, 2);
  }
});

test("addBusinessDays: n=0 returns the start date unchanged", () => {
  const r = addBusinessDays("2026-06-22", 0, UK);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.result, "2026-06-22");
});

test("addBusinessDays: refuses out-of-coverage dates instead of guessing", () => {
  const r = addBusinessDays("2030-01-01", 3, UK);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.reason, "outOfRange");
});

test("addBusinessDays: US Independence Day observed is skipped", () => {
  const r = addBusinessDays("2026-07-02", 1, US);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-07-06");
    assert.equal(r.skippedHolidays[0]?.date, "2026-07-03");
  }
});

test("countBusinessDays: counts working days end-inclusive", () => {
  const r = countBusinessDays("2026-06-22", "2026-06-26", UK);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.count, 4);
});

test("countBusinessDays: a holiday inside the range is not counted", () => {
  const r = countBusinessDays("2026-12-23", "2026-12-30", UK);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.count, 3);
});

test("2027 is within coverage for every scope", () => {
  for (const s of SCOPES) {
    assert.equal(
      s.coverageYears[0] <= 2027 && 2027 <= s.coverageYears[1],
      true,
      `${s.slug} should cover 2027`
    );
  }
});

test("UK 2027: Easter Monday 29 Mar is a holiday, not a business day", () => {
  assert.equal(isBusinessDay("2027-03-29", UK), false);
  assert.equal(isBusinessDay("2027-03-30", UK), true);
});

test("UK 2027: Christmas substitute days skip correctly", () => {
  const r1 = addBusinessDays("2027-12-23", 1, UK);
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.result, "2027-12-24");
  const r2 = addBusinessDays("2027-12-24", 1, UK);
  assert.equal(r2.ok, true);
  if (r2.ok) {
    assert.equal(r2.result, "2027-12-29");
    assert.deepEqual(
      r2.skippedHolidays.map((h) => h.date).sort(),
      ["2027-12-27", "2027-12-28"]
    );
  }
});

test("Scotland: 2nd January diverges from England & Wales", () => {
  assert.equal(isBusinessDay("2026-01-02", SCOT), false);
  assert.equal(isBusinessDay("2026-01-02", UK), true);
  assert.equal(isBusinessDay("2026-11-30", SCOT), false);
});

test("Scotland: the one-off 2026 World Cup bank holiday is observed", () => {
  assert.equal(isBusinessDay("2026-06-15", SCOT), false);
  assert.equal(isBusinessDay("2026-06-15", UK), true);
});

test("Northern Ireland: St Patrick's and Battle of the Boyne are holidays", () => {
  assert.equal(isBusinessDay("2026-03-17", NI), false);
  assert.equal(isBusinessDay("2026-07-13", NI), false);
  assert.equal(isBusinessDay("2026-03-17", UK), true);
});

test("Canada: Truth & Reconciliation and Victoria Day are federal holidays", () => {
  assert.equal(isBusinessDay("2026-09-30", CA), false);
  assert.equal(isBusinessDay("2026-05-18", CA), false);
  const r = addBusinessDays("2026-06-30", 1, CA);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-07-02");
    assert.equal(r.skippedHolidays[0]?.date, "2026-07-01");
  }
});

test("Australia: Australia Day and Anzac/Christmas behave nationwide", () => {
  assert.equal(isBusinessDay("2026-01-26", AU), false);
  assert.equal(isBusinessDay("2026-12-25", AU), false);
  assert.equal(isBusinessDay("2026-12-28", AU), false);
});

test("Germany: nine nationwide holidays, no weekend substitute", () => {
  assert.equal(
    Object.keys(DE.holidays).filter((d) => d.startsWith("2026")).length,
    9
  );
  assert.equal(isBusinessDay("2026-10-03", DE), false);
  assert.equal(isBusinessDay("2026-05-14", DE), false);
  const r = addBusinessDays("2027-04-30", 1, DE);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2027-05-03");
    assert.equal(r.skippedHolidays.length, 0);
  }
});

test("addCalendarDays: every day counts (no skipping)", () => {
  const r = addCalendarDays("2026-06-19", 14, UK);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.result, "2026-07-03");
});

test("addCalendarDays vs addBusinessDays give different results", () => {
  const cal = addCalendarDays("2026-06-22", 5, UK);
  const biz = addBusinessDays("2026-06-22", 5, UK);
  assert.equal(cal.ok && biz.ok, true);
  if (cal.ok && biz.ok) {
    assert.equal(cal.result, "2026-06-27");
    assert.equal(biz.result, "2026-06-29");
    assert.notEqual(cal.result, biz.result);
  }
});

test("addCalendarDays: flags a non-working landing day and next working day", () => {
  const r = addCalendarDays("2026-06-22", 5, UK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.landsOnNonWorkingDay, true);
    assert.equal(r.nextWorkingDay, "2026-06-29");
  }
});

test("addCalendarDays: refuses out-of-coverage results", () => {
  const r = addCalendarDays("2027-12-30", 10, UK);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.reason, "outOfRange");
});

// ============================================================================
// "Is It a Holiday?" lookup engine
// ============================================================================

test("isHolidayOn: yes on a known holiday, with the name", () => {
  const r = isHolidayOn("2026-12-25", UK);
  assert.equal(r.ok, true);
  if (r.ok && r.holiday) assert.equal(r.name, "Christmas Day");
});

test("isHolidayOn: no on an ordinary weekday, flags weekend correctly", () => {
  const weekday = isHolidayOn("2026-06-24", UK); // a Wednesday
  assert.equal(weekday.ok, true);
  if (weekday.ok) {
    assert.equal(weekday.holiday, false);
    if (!weekday.holiday) assert.equal(weekday.weekend, false);
  }
  const sat = isHolidayOn("2026-06-20", UK); // Saturday, not a holiday
  assert.equal(sat.ok, true);
  if (sat.ok && !sat.holiday) assert.equal(sat.weekend, true);
});

test("isHolidayOn: a holiday that falls on a weekend reports both", () => {
  // CA bank Independence Day 2026-07-04 is a Saturday AND a listed bank holiday.
  const r = isHolidayOn("2026-07-04", CAL_BANK);
  assert.equal(r.ok, true);
  if (r.ok && r.holiday) assert.equal(r.weekend, true);
});

test("isHolidayOn: refuses outside coverage rather than guess", () => {
  const r = isHolidayOn("2030-01-01", UK);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.reason, "outOfRange");
});

test("nextHolidayOnOrAfter: finds the next holiday and counts the days", () => {
  // 2026-06-24 -> next US federal holiday is Independence Day observed 2026-07-03.
  const r = nextHolidayOnOrAfter("2026-06-24", US);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.date, "2026-07-03");
    assert.equal(r.name, "Independence Day (observed)");
    assert.equal(r.daysAway, 9);
  }
});

test("nextHolidayOnOrAfter: includes the same day if it is a holiday", () => {
  const r = nextHolidayOnOrAfter("2026-12-25", UK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.date, "2026-12-25");
    assert.equal(r.daysAway, 0);
  }
});

test("nextHolidayOnOrAfter: honest 'none' at end of data, never a guess", () => {
  const r = nextHolidayOnOrAfter("2027-12-29", UK); // after the last UK 2027 holiday
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.reason, "none");
});

test("daysBetween / holidaysInYear: correct counts", () => {
  assert.equal(daysBetween("2026-06-24", "2026-07-03"), 9);
  assert.equal(holidaysInYear(DE, 2026).length, 9);
  assert.equal(holidaysInYear(US, 2026).length, 11);
  // sorted ascending
  const rows = holidaysInYear(US, 2026);
  assert.deepEqual(
    rows.map((r) => r.date),
    [...rows.map((r) => r.date)].sort()
  );
});

// ============================================================================
// The product thesis: California institutions GENUINELY DIVERGE
// (these are the load-bearing correctness cases from the research brief)
// ============================================================================

test("CA: court holiday set is richer than the state-office set", () => {
  // Lincoln's Birthday (Feb 12) and Native American Day are court-only.
  assert.equal(isHolidayOn("2026-02-12", CAL_COURT).ok && true, true);
  const court = isHolidayOn("2026-02-12", CAL_COURT);
  assert.equal(court.ok && court.holiday, true);
  const gov = isHolidayOn("2026-02-12", CAL_GOV);
  assert.equal(gov.ok && !gov.holiday, true); // NOT a state-office holiday
});

test("CA: Columbus Day is federal-only — not a CA state/court holiday", () => {
  assert.equal(
    isHolidayOn("2026-10-12", US).ok && (isHolidayOn("2026-10-12", US) as any).holiday,
    true
  );
  const gov = isHolidayOn("2026-10-12", CAL_GOV);
  assert.equal(gov.ok && !gov.holiday, true);
  const court = isHolidayOn("2026-10-12", CAL_COURT);
  assert.equal(court.ok && !court.holiday, true);
});

test("CA: César Chávez Day (Mar 31) is a state + court holiday, not federal", () => {
  const fed = isHolidayOn("2026-03-31", US);
  assert.equal(fed.ok && !fed.holiday, true);
  const gov = isHolidayOn("2026-03-31", CAL_GOV);
  assert.equal(gov.ok && gov.holiday, true);
});

test("CA Saturday-holiday divergence: 2026-07-04 (Sat) resolves four ways", () => {
  // Bank: Jul 4 listed, no Friday substitute → Jul 3 is NOT a bank holiday.
  const bankFri = isHolidayOn("2026-07-03", CAL_BANK);
  assert.equal(bankFri.ok && !bankFri.holiday, true);
  // Court: shifts to Friday Jul 3 (court IS closed Jul 3).
  const courtFri = isHolidayOn("2026-07-03", CAL_COURT);
  assert.equal(courtFri.ok && courtFri.holiday, true);
  // State gov: no Jul 3 closure (holiday credit), offices open.
  const govFri = isHolidayOn("2026-07-03", CAL_GOV);
  assert.equal(govFri.ok && !govFri.holiday, true);
  // US federal: Jul 3 observed (closed).
  const fedFri = isHolidayOn("2026-07-03", US);
  assert.equal(fedFri.ok && fedFri.holiday, true);
});

test("CA bank: a Saturday holiday yields no Friday substitute closure", () => {
  // 2027-12-25 (Sat) Christmas: bank lists Dec 25, no Dec 24 substitute.
  const fri = isHolidayOn("2027-12-24", CAL_BANK);
  assert.equal(fri.ok && !fri.holiday, true);
  // Court DOES shift to Friday Dec 24, 2027.
  const courtFri = isHolidayOn("2027-12-24", CAL_COURT);
  assert.equal(courtFri.ok && courtFri.holiday, true);
});

// ============================================================================
// Answer builder — the citable fact in the HTML
// ============================================================================

test("scopeQuestion: institution-aware phrasing", () => {
  assert.equal(scopeQuestion(US), "Is it a holiday in US today?");
  assert.equal(
    scopeQuestion(CAL_BANK),
    "Is it a bank holiday in California today?"
  );
  assert.equal(
    scopeQuestion(CAL_COURT),
    "Is it a court holiday in California today?"
  );
  assert.equal(
    scopeQuestion(CAL_GOV),
    "Is it a government holiday in California today?"
  );
});

test("resolveAnswer: YES on a holiday carries the date, name and source", () => {
  const a = resolveAnswer(UK, "2026-12-25");
  assert.equal(a.isHoliday, true);
  assert.ok(a.text.includes("Yes"));
  assert.ok(a.text.includes("Christmas Day"));
  assert.ok(a.text.includes(UK.sourceUrl));
  assert.ok(a.text.includes("2026")); // dated, never undated "today"
});

test("resolveAnswer: NO gives the reason and the next occurrence", () => {
  const a = resolveAnswer(US, "2026-06-24");
  assert.equal(a.isHoliday, false);
  assert.ok(a.text.startsWith("Is it a holiday in US today? No."));
  assert.ok(a.next);
  assert.equal(a.next?.date, "2026-07-03");
  assert.ok(a.text.includes("Independence Day"));
});

test("resolveAnswer: out-of-range refuses, never guesses", () => {
  const a = resolveAnswer(UK, "2030-01-01");
  assert.equal(a.outOfRange, true);
  assert.ok(/won't guess/i.test(a.text));
});

// ============================================================================
// Hierarchy & routing helpers (URL <-> scope mapping must be stable)
// ============================================================================

test("hierarchy: country scopes are their own root", () => {
  for (const c of COUNTRY_SCOPES) {
    assert.equal(c.level, "country");
    assert.equal(c.countrySlug, c.slug);
  }
});

test("hierarchy: subdivisions and institutions resolve from URL segments", () => {
  const cal = getSubdivision("us", "california");
  assert.ok(cal, "us/california resolves");
  assert.equal(cal?.slug, "us-california");
  const scot = getSubdivision("uk", "scotland");
  assert.equal(scot?.slug, "uk-scotland");
  const bank = getInstitution("us", "california", "bank");
  assert.equal(bank?.slug, "us-california-bank");
  const court = getInstitution("us", "california", "court");
  assert.equal(court?.slug, "us-california-court");
});

test("hierarchy: subdivisionsOf / institutionsOf", () => {
  const usSubs = subdivisionsOf("us");
  assert.ok(usSubs.some((s) => s.slug === "us-california"));
  const ukSubs = subdivisionsOf("uk");
  assert.equal(ukSubs.length, 2); // Scotland + NI
  const calInsts = institutionsOf("US-CA");
  assert.equal(calInsts.length, 3); // bank, court, government
});

test("subdivisionSegment strips the country prefix", () => {
  assert.equal(subdivisionSegment(CAL), "california");
  assert.equal(subdivisionSegment(SCOT), "scotland");
  assert.equal(subdivisionSegment(NI), "northern-ireland");
});

test("param generators only enumerate scopes we actually hold", () => {
  const subs = subdivisionParams();
  // every generated param must resolve to a real scope
  for (const p of subs) {
    assert.ok(getSubdivision(p.country, p.subdivision), `${p.country}/${p.subdivision}`);
  }
  const insts = institutionParams();
  for (const p of insts) {
    assert.ok(
      getInstitution(p.country, p.subdivision, p.institution),
      `${p.country}/${p.subdivision}/${p.institution}`
    );
  }
  // California contributes exactly its 3 institutions.
  assert.equal(insts.filter((p) => p.subdivision === "california").length, 3);
});

test("back-compat: getCountry / getCountryScope still resolve", () => {
  assert.equal(getCountry("uk")?.slug, "uk");
  assert.equal(getCountryScope("us")?.slug, "us");
});

// ============================================================================
// Data integrity (the honesty moat in code form)
// ============================================================================

test("every scope carries a source + ISO verifiedAt + non-empty holidays", () => {
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  for (const s of SCOPES) {
    assert.ok(s.sourceUrl.startsWith("https://"), `${s.slug} https source`);
    assert.ok(ISO.test(s.verifiedAt), `${s.slug} ISO verifiedAt`);
    assert.ok(Object.keys(s.holidays).length > 0, `${s.slug} non-empty`);
  }
});

test("institution scopes declare a subdivisionCode and non-public institution", () => {
  for (const s of SCOPES) {
    if (s.level !== "institution") continue;
    assert.ok(s.subdivisionCode, `${s.slug} has subdivisionCode`);
    assert.notEqual(s.institution, "public", `${s.slug} non-public`);
  }
});

test("source/institution coherence: a court scope never cites a bank source", () => {
  for (const s of SCOPES) {
    if (s.institution === "court") {
      assert.ok(
        !s.sourceUrl.includes("federalreserve.gov"),
        `${s.slug} must not cite the Fed`
      );
    }
    if (s.institution === "bank") {
      assert.ok(
        !s.sourceUrl.includes("courts.ca.gov"),
        `${s.slug} must not cite the courts`
      );
    }
  }
});

test("every holiday date is valid ISO within its declared coverage", () => {
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  for (const s of SCOPES) {
    for (const [date] of Object.entries(s.holidays)) {
      assert.ok(ISO.test(date), `${s.slug} ${date} ISO`);
      const y = Number(date.slice(0, 4));
      assert.ok(
        y >= s.coverageYears[0] && y <= s.coverageYears[1],
        `${s.slug} ${date} within coverage`
      );
    }
  }
});
