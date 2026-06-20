import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addBusinessDays,
  addCalendarDays,
  countBusinessDays,
  isBusinessDay,
} from "../lib/businessDays.ts";
import { COUNTRIES, getCountry } from "../data/holidays.ts";
import { PROCESSES } from "../data/processes.ts";

const UK = getCountry("uk")!;
const US = getCountry("us")!;
const SCOT = getCountry("uk-scotland")!;
const NI = getCountry("uk-northern-ireland")!;
const CA = getCountry("ca")!;
const AU = getCountry("au")!;
const DE = getCountry("de")!;

test("dataset loads the expected countries", () => {
  assert.ok(UK, "UK country present");
  assert.ok(US, "US country present");
});

test("isBusinessDay: weekend is not a business day", () => {
  // 2026-06-20 is a Saturday.
  assert.equal(isBusinessDay("2026-06-20", UK), false);
  // 2026-06-22 is a Monday.
  assert.equal(isBusinessDay("2026-06-22", UK), true);
});

test("isBusinessDay: a public holiday is not a business day", () => {
  // UK Christmas Day 2026.
  assert.equal(isBusinessDay("2026-12-25", UK), false);
});

test("addBusinessDays: simple offset skips the weekend", () => {
  // Thursday 2026-06-18 + 2 business days -> Mon 2026-06-22 (skips Sat/Sun).
  const r = addBusinessDays("2026-06-18", 2, UK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-06-22");
    assert.equal(r.skippedWeekendDays, 2);
    assert.equal(r.skippedHolidays.length, 0);
  }
});

test("addBusinessDays: skips a public holiday and records it", () => {
  // Start Wed 2026-12-23 + 2 business days in the UK.
  // 24th (Thu) = business day #1; 25th Christmas (holiday, skip);
  // 26th/27th weekend (skip); 28th Boxing Day substitute (holiday, skip);
  // 29th Tue = business day #2 -> 2026-12-29.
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
  // 2026-07-02 (Thu) + 1 business day. 3rd is observed Independence Day (skip),
  // 4th/5th weekend, 6th Mon -> 2026-07-06.
  const r = addBusinessDays("2026-07-02", 1, US);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-07-06");
    assert.equal(r.skippedHolidays[0]?.date, "2026-07-03");
  }
});

test("countBusinessDays: counts working days end-inclusive", () => {
  // Mon 2026-06-22 -> Fri 2026-06-26: Tue,Wed,Thu,Fri = 4 business days.
  const r = countBusinessDays("2026-06-22", "2026-06-26", UK);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.count, 4);
});

test("countBusinessDays: a holiday inside the range is not counted", () => {
  // Across Christmas: Wed 2026-12-23 -> Wed 2026-12-30.
  // Candidate days 24..30: 24(biz),25(hol),26-27(wknd),28(hol),29(biz),30(biz)=3.
  const r = countBusinessDays("2026-12-23", "2026-12-30", UK);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.count, 3);
});

// --- 2027 coverage ----------------------------------------------------------

test("2027 is within coverage for every scope", () => {
  for (const c of COUNTRIES) {
    assert.equal(c.coverageYears[0] <= 2027 && 2027 <= c.coverageYears[1], true,
      `${c.slug} should cover 2027`);
  }
});

test("UK 2027: Easter Monday 29 Mar is a holiday, not a business day", () => {
  assert.equal(isBusinessDay("2027-03-29", UK), false);
  assert.equal(isBusinessDay("2027-03-30", UK), true);
});

test("UK 2027: Christmas substitute days skip correctly", () => {
  // 2027-12-25 (Sat) & 26 (Sun) -> substitutes Mon 27 + Tue 28.
  // Thu 2027-12-23 + 1 biz day: Fri 24 is business -> 2027-12-24.
  const r1 = addBusinessDays("2027-12-23", 1, UK);
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.result, "2027-12-24");
  // Fri 2027-12-24 + 1 biz day: skip Sat/Sun (wknd), Mon 27 (hol), Tue 28 (hol),
  // Wed 29 is the next business day.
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

// --- New scopes diverge from England & Wales --------------------------------

test("Scotland: 2nd January is a holiday but St Andrew's is England&Wales-free", () => {
  assert.equal(isBusinessDay("2026-01-02", SCOT), false); // 2nd January (Scot)
  assert.equal(isBusinessDay("2026-01-02", UK), true); // not in E&W
  assert.equal(isBusinessDay("2026-11-30", SCOT), false); // St Andrew's (Scot)
});

test("Scotland: the one-off 2026 World Cup bank holiday is observed", () => {
  // 2026-06-15 is a Monday World Cup bank holiday in Scotland only.
  assert.equal(isBusinessDay("2026-06-15", SCOT), false);
  assert.equal(isBusinessDay("2026-06-15", UK), true);
});

test("Northern Ireland: St Patrick's and Battle of the Boyne are holidays", () => {
  assert.equal(isBusinessDay("2026-03-17", NI), false); // St Patrick's
  assert.equal(isBusinessDay("2026-07-13", NI), false); // Boyne (substitute)
  assert.equal(isBusinessDay("2026-03-17", UK), true); // not in E&W
});

// --- Canada / Australia / Germany -------------------------------------------

test("Canada: Truth & Reconciliation and Victoria Day are federal holidays", () => {
  assert.equal(isBusinessDay("2026-09-30", CA), false); // Truth & Reconciliation
  assert.equal(isBusinessDay("2026-05-18", CA), false); // Victoria Day
  // 2026-07-01 Canada Day (Wed).
  const r = addBusinessDays("2026-06-30", 1, CA);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-07-02");
    assert.equal(r.skippedHolidays[0]?.date, "2026-07-01");
  }
});

test("Australia: Australia Day and Anzac/Christmas behave nationwide", () => {
  assert.equal(isBusinessDay("2026-01-26", AU), false); // Australia Day (Mon)
  // Christmas 2026 Fri + Boxing substitute Mon 28.
  assert.equal(isBusinessDay("2026-12-25", AU), false);
  assert.equal(isBusinessDay("2026-12-28", AU), false);
});

test("Germany: nine nationwide holidays, no weekend substitute", () => {
  assert.equal(Object.keys(DE.holidays).filter((d) => d.startsWith("2026")).length, 9);
  assert.equal(isBusinessDay("2026-10-03", DE), false); // Unity Day
  assert.equal(isBusinessDay("2026-05-14", DE), false); // Ascension
  // 2027-05-01 Tag der Arbeit falls on a Saturday and is NOT moved (lost).
  // The next business day after Fri 2027-04-30 is Mon 2027-05-03, with no
  // holiday recorded for the weekend.
  const r = addBusinessDays("2027-04-30", 1, DE);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2027-05-03");
    assert.equal(r.skippedHolidays.length, 0); // no substitute day
  }
});

// --- Calendar vs business day distinction ------------------------------------

test("addCalendarDays: every day counts (no skipping)", () => {
  // Fri 2026-06-19 + 14 calendar days = Fri 2026-07-03 (raw +14 days).
  const r = addCalendarDays("2026-06-19", 14, UK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.result, "2026-07-03");
  }
});

test("addCalendarDays vs addBusinessDays give different results", () => {
  const cal = addCalendarDays("2026-06-22", 5, UK);
  const biz = addBusinessDays("2026-06-22", 5, UK);
  assert.equal(cal.ok && biz.ok, true);
  if (cal.ok && biz.ok) {
    assert.equal(cal.result, "2026-06-27"); // +5 calendar = Sat 27 Jun
    assert.equal(biz.result, "2026-06-29"); // +5 business = Mon 29 Jun
    assert.notEqual(cal.result, biz.result);
  }
});

test("addCalendarDays: flags a non-working landing day and next working day", () => {
  // 2026-06-22 (Mon) + 5 calendar = Sat 2026-06-27 -> non-working.
  const r = addCalendarDays("2026-06-22", 5, UK);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.landsOnNonWorkingDay, true);
    assert.equal(r.nextWorkingDay, "2026-06-29"); // Mon
  }
});

test("addCalendarDays: refuses out-of-coverage results", () => {
  const r = addCalendarDays("2027-12-30", 10, UK); // crosses into 2028
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.reason, "outOfRange");
});

// --- Process data integrity --------------------------------------------------

// Lock the day-basis of EVERY process so a future edit can't silently turn a
// calendar-day legal deadline (or an estimate) back into a business-day count.
// This is the YMYL correctness invariant the deep-dive flagged.
const EXPECTED_DAY_BASIS: Record<
  string,
  { dayType: "business" | "calendar"; isEstimate: boolean }
> = {
  // Fixed working-day SLAs — genuinely business-day.
  "bank-transfer-clears": { dayType: "business", isEstimate: false },
  "card-refund-arrives": { dayType: "business", isEstimate: false },
  "standard-delivery-arrives": { dayType: "business", isEstimate: false },
  // Fixed CALENDAR-day legal deadlines — never business-day.
  "cooling-off-period-ends": { dayType: "calendar", isEstimate: false },
  "notice-period-ends": { dayType: "calendar", isEstimate: false },
  // Published typical timeframes / targets — ESTIMATES, not deadlines, counted
  // in calendar days and never presented as a precise business-day SLA.
  "tax-refund-arrives": { dayType: "calendar", isEstimate: true },
  "passport-renewal-arrives": { dayType: "calendar", isEstimate: true },
};

test("processes: every process has a locked, correct day-basis classification", () => {
  // Every process must be in the expectation map, and vice versa — so adding a
  // new process forces an explicit calendar-vs-business-vs-estimate decision.
  assert.deepEqual(
    PROCESSES.map((p) => p.slug).sort(),
    Object.keys(EXPECTED_DAY_BASIS).sort()
  );
  for (const p of PROCESSES) {
    const expected = EXPECTED_DAY_BASIS[p.slug];
    assert.equal(p.dayType, expected.dayType, `${p.slug} dayType`);
    assert.equal(!!p.isEstimate, expected.isEstimate, `${p.slug} isEstimate`);
  }
});

test("processes: estimates are always calendar-day (never a false business-day SLA)", () => {
  for (const p of PROCESSES) {
    if (p.isEstimate) {
      assert.equal(
        p.dayType,
        "calendar",
        `${p.slug} is an estimate so must count calendar days, not business days`
      );
    }
  }
});

test("processes: cooling-off is calendar-day and NOT offered where the right doesn't exist (e.g. AU)", () => {
  const cooling = PROCESSES.find((p) => p.slug === "cooling-off-period-ends")!;
  assert.equal(cooling.dayType, "calendar");
  assert.equal(cooling.isEstimate ?? false, false);
  // Australia has no general change-of-mind cooling-off right — the page must
  // not exist for AU.
  assert.equal(
    cooling.availableCountries.includes("au"),
    false,
    "AU must not have a cooling-off page — no general right exists"
  );
});

test("processes: estimate copy never asserts a fixed deadline/guarantee", () => {
  for (const p of PROCESSES) {
    if (!p.isEstimate) continue;
    const haystack = (p.blurb + " " + p.caveat).toLowerCase();
    assert.ok(
      haystack.includes("estimate"),
      `${p.slug} copy should call itself an estimate`
    );
    assert.ok(
      /not a (fixed )?(deadline|guarantee)/.test(haystack) ||
        haystack.includes("not a deadline") ||
        haystack.includes("not a guarantee"),
      `${p.slug} copy should disclaim that it is not a deadline/guarantee`
    );
  }
});

test("processes: every availableCountry resolves to a real scope", () => {
  for (const p of PROCESSES) {
    for (const slug of p.availableCountries) {
      assert.ok(getCountry(slug), `${p.slug} -> ${slug} must exist`);
    }
  }
});
