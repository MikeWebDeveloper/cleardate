// ClearDate — pure holiday-lookup engine for the "Is It a Holiday?" product.
// No I/O, no "now" baked in (callers pass the reference date), fully testable.
// Sits alongside lib/businessDays.ts and reads the same Scope-shaped data.
//
// Correctness rules (same honesty contract as the business-day engine):
//   * A date is a holiday iff it appears in the scope's verified `holidays` map.
//   * We REFUSE to answer outside the scope's verified coverage years rather than
//     guess — `isHolidayOn` / `nextHolidayOnOrAfter` return an `outOfRange` shape.
//   * Weekend awareness is reported but never invented as a "holiday": a Saturday
//     that is not in the map is a non-working weekend day, not a holiday.

import type { Scope } from "@/data/holidays";
import { parseISO, toISO } from "./businessDays";

function yearInCoverage(iso: string, scope: Scope): boolean {
  const year = Number(iso.slice(0, 4));
  return year >= scope.coverageYears[0] && year <= scope.coverageYears[1];
}

function isWeekendDay(iso: string, scope: Scope): boolean {
  return scope.weekend.includes(parseISO(iso).getUTCDay());
}

export type HolidayAnswer =
  | {
      ok: true;
      /** The date the answer is true for (echoes the input). */
      date: string;
      holiday: true;
      /** The holiday's name from the verified dataset. */
      name: string;
      /** Whether the date is also a weekend day (a holiday can fall on a weekend). */
      weekend: boolean;
    }
  | {
      ok: true;
      date: string;
      holiday: false;
      /** Whether the date is a weekend day (not a holiday, but not a working day). */
      weekend: boolean;
    }
  | {
      ok: false;
      reason: "outOfRange";
      message: string;
    };

/**
 * Is `iso` a holiday in `scope`? Honest: refuses outside verified coverage rather
 * than guess. Reports weekend-ness too, so callers can say "no, but it's a
 * Saturday" without ever calling a plain weekend a "holiday".
 */
export function isHolidayOn(iso: string, scope: Scope): HolidayAnswer {
  if (!yearInCoverage(iso, scope)) return outOfRange(iso, scope);
  const name = scope.holidays[iso];
  const weekend = isWeekendDay(iso, scope);
  if (name) {
    return { ok: true, date: iso, holiday: true, name, weekend };
  }
  return { ok: true, date: iso, holiday: false, weekend };
}

export type NextHolidayAnswer =
  | { ok: true; date: string; name: string; daysAway: number }
  | { ok: false; reason: "outOfRange" | "none"; message: string };

/**
 * The next holiday in `scope` on or after `iso`. Walks the verified, sorted
 * holiday list — never extrapolates. Returns `none` if there is no further
 * holiday within coverage (honest end-of-data), and `outOfRange` if the start is
 * already outside coverage.
 */
export function nextHolidayOnOrAfter(iso: string, scope: Scope): NextHolidayAnswer {
  if (!yearInCoverage(iso, scope)) {
    return { ok: false, reason: "outOfRange", message: outOfRange(iso, scope).message };
  }
  const dates = Object.keys(scope.holidays).sort();
  const next = dates.find((d) => d >= iso);
  if (!next) {
    const [, to] = scope.coverageYears;
    return {
      ok: false,
      reason: "none",
      message: `No further ${scope.shortName} holiday on or after ${iso} within our verified data (through ${to}). We won't guess beyond it.`,
    };
  }
  return {
    ok: true,
    date: next,
    name: scope.holidays[next],
    daysAway: daysBetween(iso, next),
  };
}

/** Whole-day count from `fromISO` to `toISO` (UTC, non-negative for to >= from). */
export function daysBetween(fromISO: string, toISO_: string): number {
  const ms = parseISO(toISO_).getTime() - parseISO(fromISO).getTime();
  return Math.round(ms / 86400000);
}

/** All holidays in `scope` for a given calendar year, sorted, as {date, name}. */
export function holidaysInYear(
  scope: Scope,
  year: number
): { date: string; name: string }[] {
  return Object.entries(scope.holidays)
    .filter(([d]) => Number(d.slice(0, 4)) === year)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([date, name]) => ({ date, name }));
}

function outOfRange(
  iso: string,
  scope: Scope
): { ok: false; reason: "outOfRange"; message: string } {
  const [from, to] = scope.coverageYears;
  return {
    ok: false,
    reason: "outOfRange",
    message:
      `We only hold verified ${scope.shortName} holiday data for ${from}` +
      (from === to ? "" : `–${to}`) +
      `. The date ${iso} falls outside that, so we won't guess — extend the dataset to answer it.`,
  };
}

// Re-export the formatters callers commonly need next to a lookup, so pages can
// import a single module for the "Is it a holiday?" answer.
export { formatLong, toISO } from "./businessDays";
