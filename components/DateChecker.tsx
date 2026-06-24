"use client";

// Demoted, OPTIONAL secondary tool: "check another date". The flagship answer is
// server-rendered HTML (AnswerCard); this is a convenience widget only, never the
// source of the headline fact. Runs entirely client-side over the offline scope
// data — no network — and refuses outside verified coverage rather than guess.

import { useMemo, useState } from "react";
import type { Scope } from "@/data/holidays";
import { formatLong, toISO } from "@/lib/businessDays";
import { isHolidayOn } from "@/lib/holidayLookup";

type SerializableScope = Pick<
  Scope,
  "shortName" | "name" | "institution" | "weekend" | "coverageYears" | "holidays"
>;

export function DateChecker({ scope }: { scope: SerializableScope }) {
  const [date, setDate] = useState<string>(() => {
    const today = toISO(new Date());
    const year = Number(today.slice(0, 4));
    if (year < scope.coverageYears[0]) return `${scope.coverageYears[0]}-01-05`;
    if (year > scope.coverageYears[1]) return `${scope.coverageYears[1]}-12-15`;
    return today;
  });

  const result = useMemo(
    () => isHolidayOn(date, scope as Scope),
    [date, scope]
  );

  const [fromY, toY] = scope.coverageYears;

  return (
    <section className="checker" aria-label="Check another date">
      <label className="checker-label" htmlFor="check-date">
        Check another date
      </label>
      <input
        id="check-date"
        type="date"
        value={date}
        min={`${fromY}-01-01`}
        max={`${toY}-12-31`}
        onChange={(e) => setDate(e.target.value)}
      />
      <div className="checker-out" role="status" aria-live="polite">
        {!result.ok ? (
          <p className="checker-warn">{result.message}</p>
        ) : result.holiday ? (
          <p>
            <strong>Yes</strong> — {formatLong(date)} is{" "}
            <strong>{result.name}</strong> ({scope.shortName}).
          </p>
        ) : (
          <p>
            <strong>No</strong> — {formatLong(date)} is not a {label(scope)} in{" "}
            {scope.shortName}
            {result.weekend ? " (it’s a weekend)" : ""}.
          </p>
        )}
      </div>
    </section>
  );
}

function label(scope: SerializableScope): string {
  switch (scope.institution) {
    case "bank":
      return "bank holiday";
    case "court":
      return "court holiday";
    case "school":
      return "school holiday";
    case "government":
      return "government holiday";
    default:
      return "holiday";
  }
}
