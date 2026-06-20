"use client";

// The interactive core: pick a start date, see the business-day deadline land,
// with the skipped weekends/holidays shown so the answer is transparent (not a
// black box). Runs entirely client-side over the offline dataset — no network.

import { useMemo, useState } from "react";
import type { Country } from "@/data/holidays";
import { addBusinessDays, formatLong, toISO } from "@/lib/businessDays";

type SerializableCountry = Pick<
  Country,
  "slug" | "code" | "name" | "shortName" | "weekend" | "coverageYears" | "holidays"
>;

export function DeadlineCalculator({
  country,
  offset,
  label,
}: {
  country: SerializableCountry;
  offset: number;
  label: string;
}) {
  const [start, setStart] = useState<string>(() => {
    // Default to today, but clamp into coverage so the first render is valid.
    const today = toISO(new Date());
    const year = Number(today.slice(0, 4));
    if (year < country.coverageYears[0]) return `${country.coverageYears[0]}-01-05`;
    if (year > country.coverageYears[1]) return `${country.coverageYears[1]}-12-15`;
    return today;
  });

  const result = useMemo(
    () => addBusinessDays(start, offset, country as Country),
    [start, offset, country]
  );

  return (
    <section className="calc" aria-label={`${label} calculator`}>
      <label className="calc-label" htmlFor="start">
        Start date
      </label>
      <input
        id="start"
        type="date"
        value={start}
        min={`${country.coverageYears[0]}-01-01`}
        max={`${country.coverageYears[1]}-12-31`}
        onChange={(e) => setStart(e.target.value)}
      />

      {result.ok ? (
        <div className="calc-answer">
          <p className="calc-headline">
            <strong>{label}</strong> falls on{" "}
            <strong>{formatLong(result.result)}</strong>
          </p>
          <p className="calc-detail">
            {offset} business day{offset === 1 ? "" : "s"} after {formatLong(start)},
            skipping {result.skippedWeekendDays} weekend day
            {result.skippedWeekendDays === 1 ? "" : "s"}
            {result.skippedHolidays.length > 0 ? (
              <>
                {" "}and {result.skippedHolidays.length} public holiday
                {result.skippedHolidays.length === 1 ? "" : "s"}:
                <ul className="calc-holidays">
                  {result.skippedHolidays.map((h) => (
                    <li key={h.date}>
                      {h.name} ({formatLong(h.date)})
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <> and no public holidays.</>
            )}
          </p>
        </div>
      ) : (
        <div className="calc-answer calc-warn">
          <p>{result.message}</p>
        </div>
      )}
    </section>
  );
}
