"use client";

// The interactive core: pick a start date, see the deadline land, with the
// skipped weekends/holidays (business-day mode) or the next working day
// (calendar mode) shown so the answer is transparent, not a black box. Runs
// entirely client-side over the offline dataset — no network.

import { useMemo, useState } from "react";
import type { Country } from "@/data/holidays";
import type { DayType } from "@/data/processes";
import {
  addBusinessDays,
  addCalendarDays,
  formatLong,
  toISO,
} from "@/lib/businessDays";

type SerializableCountry = Pick<
  Country,
  | "slug"
  | "code"
  | "name"
  | "shortName"
  | "weekend"
  | "coverageYears"
  | "holidays"
>;

export function DeadlineCalculator({
  country,
  offset,
  label,
  dayType,
  isEstimate = false,
}: {
  country: SerializableCountry;
  offset: number;
  label: string;
  dayType: DayType;
  /**
   * When true, this is a published typical timeframe / target (passport, tax
   * refund) — NOT a fixed deadline. We frame the output as "expect around…",
   * never "ends on", and never show a next-working-day "use this for the
   * deadline" note, because there is no legal deadline to anchor.
   */
  isEstimate?: boolean;
}) {
  const [start, setStart] = useState<string>(() => {
    // Default to today, but clamp into coverage so the first render is valid.
    const today = toISO(new Date());
    const year = Number(today.slice(0, 4));
    if (year < country.coverageYears[0]) return `${country.coverageYears[0]}-01-05`;
    if (year > country.coverageYears[1]) return `${country.coverageYears[1]}-12-15`;
    return today;
  });
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      dayType === "calendar"
        ? addCalendarDays(start, offset, country as Country)
        : addBusinessDays(start, offset, country as Country),
    [start, offset, country, dayType]
  );

  const [fromY, toY] = country.coverageYears;
  const coverageLabel = fromY === toY ? `${fromY}` : `${fromY}–${toY}`;

  async function copyResult(iso: string) {
    try {
      await navigator.clipboard.writeText(formatLong(iso));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard may be unavailable; silently ignore */
    }
  }

  return (
    <section className="calc" aria-label={`${label} calculator`}>
      <div className="calc-head">
        <label className="calc-label" htmlFor="start">
          Start date
        </label>
        <span
          className="calc-mode"
          data-mode={isEstimate ? "estimate" : dayType}
        >
          {isEstimate
            ? "Estimate · calendar days"
            : dayType === "calendar"
            ? "Calendar days"
            : "Business days"}
        </span>
      </div>
      <input
        id="start"
        type="date"
        value={start}
        min={`${fromY}-01-01`}
        max={`${toY}-12-31`}
        onChange={(e) => setStart(e.target.value)}
      />
      <p className="calc-hint">
        Verified {country.shortName} holiday coverage: {coverageLabel}.
      </p>

      {result.ok ? (
        <div className="calc-answer" role="status" aria-live="polite">
          <p className="calc-headline">
            <strong>{label}</strong>{" "}
            {isEstimate
              ? "— expect it around"
              : dayType === "calendar"
              ? "ends on"
              : "falls on"}{" "}
            <strong>{formatLong(result.result)}</strong>
            <button
              type="button"
              className="calc-copy"
              onClick={() => copyResult(result.result)}
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </p>

          {isEstimate ? (
            <div className="calc-detail">
              <p>
                About {offset} calendar day{offset === 1 ? "" : "s"} after{" "}
                {formatLong(start)} — a rough, published typical timeframe, not a
                deadline or guarantee. The real time depends on processing and any
                checks, and can be longer.
              </p>
              <p className="calc-flag calc-flag--estimate">
                Treat this as &ldquo;expect it around here&rdquo;, not &ldquo;it
                will arrive by&rdquo;. There is no fixed date to anchor to.
              </p>
            </div>
          ) : dayType === "calendar" ? (
            <div className="calc-detail">
              <p>
                {offset} calendar day{offset === 1 ? "" : "s"} after{" "}
                {formatLong(start)} — every day counts, including weekends and
                public holidays.
              </p>
              {"landsOnNonWorkingDay" in result &&
              result.landsOnNonWorkingDay ? (
                <p className="calc-flag">
                  That date is a weekend or public holiday. The next{" "}
                  {country.shortName} working day is{" "}
                  <strong>{formatLong(result.nextWorkingDay)}</strong> — use that
                  for any in-person or postal step, but the legal deadline itself
                  is the calendar date above.
                </p>
              ) : (
                <p className="calc-flag calc-flag--ok">
                  That date is a {country.shortName} working day.
                </p>
              )}
            </div>
          ) : "skippedWeekendDays" in result ? (
            <p className="calc-detail">
              {offset} business day{offset === 1 ? "" : "s"} after{" "}
              {formatLong(start)}, skipping {result.skippedWeekendDays} weekend
              day{result.skippedWeekendDays === 1 ? "" : "s"}
              {result.skippedHolidays.length > 0 ? (
                <>
                  {" "}
                  and {result.skippedHolidays.length} public holiday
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
          ) : null}
        </div>
      ) : (
        <div className="calc-answer calc-warn" role="status" aria-live="polite">
          <p>{result.message}</p>
        </div>
      )}
    </section>
  );
}
