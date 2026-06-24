// Server-rendered, sourced, dated holiday table — the body AI Overviews also
// love. Plain HTML; lists exactly the verified holidays for the given year, in
// date order, with the weekday. No invented rows.

import type { Scope } from "@/data/holidays";
import { formatLong } from "@/lib/businessDays";
import { holidaysInYear } from "@/lib/holidayLookup";

export function HolidayTable({ scope, year }: { scope: Scope; year: number }) {
  const rows = holidaysInYear(scope, year);
  if (rows.length === 0) return null;
  return (
    <table className="holiday-table">
      <caption className="muted">
        {rows.length} verified {scope.shortName} holiday
        {rows.length === 1 ? "" : "s"} in {year}.
      </caption>
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Holiday</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((h) => (
          <tr key={h.date}>
            <td>
              <time dateTime={h.date}>{formatLong(h.date)}</time>
            </td>
            <td>{h.name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
