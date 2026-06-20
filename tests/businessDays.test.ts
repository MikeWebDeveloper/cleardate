import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addBusinessDays,
  countBusinessDays,
  isBusinessDay,
} from "../lib/businessDays.ts";
import { getCountry } from "../data/holidays.ts";

const UK = getCountry("uk")!;
const US = getCountry("us")!;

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
