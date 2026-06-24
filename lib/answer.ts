// ClearDate — builds the answer-first, server-rendered "Is it a holiday?" answer
// as plain data + a single canonical answer STRING. The page renders this string
// in fetchable HTML and the QAPage JSON-LD restates the SAME string verbatim —
// so the citable fact in the markup is exactly what the answer engine quotes.
//
// Honesty: the answer always carries the date it is true for (never an undated
// "today"), names the institution + region, gives the yes/no + reason + the next
// occurrence, and is refused outside verified coverage rather than guessed.

import type { Scope } from "@/data/holidays";
import { formatLong } from "./businessDays";
import {
  isHolidayOn,
  nextHolidayOnOrAfter,
  type HolidayAnswer,
} from "./holidayLookup";

/** The human question this scope's page answers, e.g.
 * "Is it a bank holiday in California today?". */
export function scopeQuestion(scope: Scope): string {
  const kind =
    scope.institution === "public"
      ? "a holiday"
      : scope.institution === "bank"
        ? "a bank holiday"
        : scope.institution === "court"
          ? "a court holiday"
          : scope.institution === "school"
            ? "a school holiday"
            : "a government holiday";
  const region =
    scope.institution === "public" || scope.level === "country"
      ? `in ${scope.shortName}`
      : `in ${regionName(scope)}`;
  return `Is it ${kind} ${region} today?`;
}

/** The bare region name for an institution scope (strips the trailing role). */
function regionName(scope: Scope): string {
  return scope.shortName
    .replace(/ banks?$/i, "")
    .replace(/ courts?$/i, "")
    .replace(/ state offices?$/i, "")
    .trim();
}

export type ResolvedAnswer = {
  /** The date the answer is true for (the build/"as of" date). */
  asOf: string;
  /** The yes/no + reason + next-occurrence answer, as a single canonical string. */
  text: string;
  /** Structured form for richer rendering. */
  isHoliday: boolean;
  holidayName?: string;
  /** The next holiday on/after asOf, if within coverage. */
  next?: { date: string; name: string; daysAway: number };
  /** True when asOf is outside verified coverage (answer is an honest refusal). */
  outOfRange: boolean;
  raw: HolidayAnswer;
};

/**
 * Build the answer for `scope` as of `asOf` (ISO). Pure: no "now".
 */
export function resolveAnswer(scope: Scope, asOf: string): ResolvedAnswer {
  const raw = isHolidayOn(asOf, scope);
  const q = scopeQuestion(scope).replace(/\?$/, "");
  const source = `Source: ${scope.sourceUrl} (verified ${scope.verifiedAt}).`;

  if (!raw.ok) {
    return {
      asOf,
      text: `${q}? We hold verified ${scope.shortName} data only for ${scope.coverageYears[0]}–${scope.coverageYears[1]}, so we won't guess for ${asOf}. ${source}`,
      isHoliday: false,
      outOfRange: true,
      raw,
    };
  }

  const when = formatLong(asOf);

  if (raw.holiday) {
    return {
      asOf,
      text: `${q}? Yes. ${when} is ${raw.name}. ${source}`,
      isHoliday: true,
      holidayName: raw.name,
      outOfRange: false,
      raw,
    };
  }

  // Not a holiday — give the reason and the next occurrence.
  const next = nextHolidayOnOrAfter(asOf, scope);
  if (next.ok) {
    const nextWhen = formatLong(next.date);
    const away =
      next.daysAway === 0
        ? "today"
        : next.daysAway === 1
          ? "tomorrow"
          : `${next.daysAway} days away`;
    return {
      asOf,
      text: `${q}? No. ${when} is not ${lowerKind(scope)}. The next ${scope.shortName} holiday is ${next.name}, ${nextWhen} (${away}). ${source}`,
      isHoliday: false,
      next: { date: next.date, name: next.name, daysAway: next.daysAway },
      outOfRange: false,
      raw,
    };
  }

  return {
    asOf,
    text: `${q}? No. ${when} is not ${lowerKind(scope)}. ${source}`,
    isHoliday: false,
    outOfRange: false,
    raw,
  };
}

function lowerKind(scope: Scope): string {
  return scope.institution === "public"
    ? "a holiday"
    : scope.institution === "bank"
      ? "a bank holiday"
      : scope.institution === "court"
        ? "a court holiday"
        : scope.institution === "school"
          ? "a school holiday"
          : "a government holiday";
}
