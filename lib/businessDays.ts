// ClearDate — pure business-day engine. No I/O, no dates-of-"now" baked in
// (callers pass the reference date), fully unit-testable. This is the only code
// that does date arithmetic; pages and the (future) API call into it.
//
// Correctness rules:
//   * A "business day" = a day that is neither a weekend day (per country) nor a
//     public holiday in that country's dataset.
//   * We refuse to answer outside the country's verified coverage years rather
//     than guess. Honesty over a plausible-looking wrong answer.

import type { Country } from "@/data/holidays";

/** Parse an ISO YYYY-MM-DD into a UTC date (no timezone drift). */
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Format a UTC date back to ISO YYYY-MM-DD. */
export function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Human, locale-stable long form, e.g. "Friday, 3 April 2026". */
export function formatLong(iso: string): string {
  return parseISO(iso).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function isWeekend(date: Date, country: Country): boolean {
  return country.weekend.includes(date.getUTCDay());
}

function isHoliday(date: Date, country: Country): boolean {
  return toISO(date) in country.holidays;
}

/** True if `iso` is a working (business) day in the country. */
export function isBusinessDay(iso: string, country: Country): boolean {
  const d = parseISO(iso);
  return !isWeekend(d, country) && !isHoliday(d, country);
}

function yearInCoverage(iso: string, country: Country): boolean {
  const year = Number(iso.slice(0, 4));
  return year >= country.coverageYears[0] && year <= country.coverageYears[1];
}

export type AddResult =
  | {
      ok: true;
      /** The resulting business day, ISO. */
      result: string;
      /** Public holidays that were skipped along the way (date -> name). */
      skippedHolidays: { date: string; name: string }[];
      /** Number of weekend days skipped. */
      skippedWeekendDays: number;
    }
  | {
      ok: false;
      /** Why we declined — used to render an honest message, not a wrong date. */
      reason: "outOfRange";
      message: string;
    };

/**
 * Add `n` business days to `startISO` (n may be 0). The start date itself is not
 * counted; we step forward to whole business days. Refuses (ok:false) if either
 * the start or the computed result would leave the country's verified coverage.
 */
export function addBusinessDays(
  startISO: string,
  n: number,
  country: Country
): AddResult {
  if (!yearInCoverage(startISO, country)) {
    return outOfRange(startISO, country);
  }
  if (n < 0) {
    // Negative offsets are valid but kept symmetric; supported for completeness.
    return subtractBusinessDays(startISO, -n, country);
  }

  const skippedHolidays: { date: string; name: string }[] = [];
  let skippedWeekendDays = 0;
  let cursor = parseISO(startISO);
  let added = 0;

  while (added < n) {
    cursor = new Date(cursor.getTime() + 86400000);
    const cursorISO = toISO(cursor);
    if (!yearInCoverage(cursorISO, country)) {
      return outOfRange(cursorISO, country);
    }
    if (isWeekend(cursor, country)) {
      skippedWeekendDays++;
      continue;
    }
    if (isHoliday(cursor, country)) {
      skippedHolidays.push({ date: cursorISO, name: country.holidays[cursorISO] });
      continue;
    }
    added++;
  }

  return {
    ok: true,
    result: toISO(cursor),
    skippedHolidays,
    skippedWeekendDays,
  };
}

function subtractBusinessDays(
  startISO: string,
  n: number,
  country: Country
): AddResult {
  const skippedHolidays: { date: string; name: string }[] = [];
  let skippedWeekendDays = 0;
  let cursor = parseISO(startISO);
  let removed = 0;

  while (removed < n) {
    cursor = new Date(cursor.getTime() - 86400000);
    const cursorISO = toISO(cursor);
    if (!yearInCoverage(cursorISO, country)) {
      return outOfRange(cursorISO, country);
    }
    if (isWeekend(cursor, country)) {
      skippedWeekendDays++;
      continue;
    }
    if (isHoliday(cursor, country)) {
      skippedHolidays.push({ date: cursorISO, name: country.holidays[cursorISO] });
      continue;
    }
    removed++;
  }

  return { ok: true, result: toISO(cursor), skippedHolidays, skippedWeekendDays };
}

/**
 * Count business days strictly BETWEEN two ISO dates (start exclusive, end
 * inclusive) — matching the common "how many working days until X" intuition.
 * Returns ok:false if the range leaves coverage.
 */
export function countBusinessDays(
  startISO: string,
  endISO: string,
  country: Country
):
  | { ok: true; count: number }
  | { ok: false; reason: "outOfRange"; message: string } {
  if (!yearInCoverage(startISO, country)) return outOfRange(startISO, country);
  if (!yearInCoverage(endISO, country)) return outOfRange(endISO, country);

  const start = parseISO(startISO);
  const end = parseISO(endISO);
  const sign = end >= start ? 1 : -1;
  let count = 0;
  let cursor = start;

  while (toISO(cursor) !== endISO) {
    cursor = new Date(cursor.getTime() + sign * 86400000);
    if (isBusinessDay(toISO(cursor), country)) count += sign;
  }
  return { ok: true, count };
}

/**
 * Add `n` CALENDAR days to `startISO` (weekends and holidays are NOT skipped —
 * every day counts). Used for genuinely calendar-based deadlines (e.g. statutory
 * cooling-off rights), where pretending the count is business-days would be
 * wrong. Still refuses outside verified coverage so we stay consistent about the
 * dataset we hold. We also report which of the elapsed days were non-working
 * days, purely as planning context (e.g. "the deadline lands on a Sunday").
 */
export function addCalendarDays(
  startISO: string,
  n: number,
  country: Country
):
  | {
      ok: true;
      result: string;
      /** Whether the resulting day is itself a non-working day. */
      landsOnNonWorkingDay: boolean;
      /** The next working day on/after the result, for operational planning. */
      nextWorkingDay: string;
    }
  | { ok: false; reason: "outOfRange"; message: string } {
  if (!yearInCoverage(startISO, country)) return outOfRange(startISO, country);
  const result = new Date(parseISO(startISO).getTime() + n * 86400000);
  const resultISO = toISO(result);
  if (!yearInCoverage(resultISO, country)) return outOfRange(resultISO, country);

  let nextWorking = new Date(result.getTime());
  while (!isBusinessDay(toISO(nextWorking), country)) {
    nextWorking = new Date(nextWorking.getTime() + 86400000);
    if (!yearInCoverage(toISO(nextWorking), country)) {
      return outOfRange(toISO(nextWorking), country);
    }
  }

  return {
    ok: true,
    result: resultISO,
    landsOnNonWorkingDay: !isBusinessDay(resultISO, country),
    nextWorkingDay: toISO(nextWorking),
  };
}

function outOfRange(
  iso: string,
  country: Country
): { ok: false; reason: "outOfRange"; message: string } {
  const [from, to] = country.coverageYears;
  return {
    ok: false,
    reason: "outOfRange",
    message:
      `We only hold verified ${country.shortName} holiday data for ${from}` +
      (from === to ? "" : `–${to}`) +
      `. The date ${iso} falls outside that, so we won't guess — extend the dataset to answer it.`,
  };
}
