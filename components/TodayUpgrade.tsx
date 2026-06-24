"use client";

// Progressive enhancement: the server already rendered a real, DATED answer ("as
// of <build day>"). If the visitor loads on a LATER day than the build, this adds
// a small live note with the answer for the real today. It NEVER replaces the
// server fact (which is what crawlers cite) and NEVER guesses outside coverage —
// it stays silent when the real today equals the build day or leaves coverage.

import { useEffect, useState } from "react";
import { formatLong, toISO } from "@/lib/businessDays";

export function TodayUpgrade({
  holidays,
  asOf,
  coverage,
  shortName,
  kind,
}: {
  holidays: Record<string, string>;
  asOf: string;
  coverage: [number, number];
  shortName: string;
  kind: string;
}) {
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const today = toISO(new Date());
    if (today <= asOf) return; // server answer is still current; say nothing.
    const year = Number(today.slice(0, 4));
    if (year < coverage[0] || year > coverage[1]) {
      setNote(
        `Today (${formatLong(today)}) is outside our verified ${shortName} data (${coverage[0]}–${coverage[1]}) — we won’t guess.`
      );
      return;
    }
    const name = holidays[today];
    if (name) {
      setNote(`Today (${formatLong(today)}) is ${name}.`);
    } else {
      // next holiday on/after today
      const next = Object.keys(holidays).sort().find((d) => d >= today);
      setNote(
        next
          ? `Today (${formatLong(today)}) is not ${kind}. Next: ${holidays[next]}, ${formatLong(next)}.`
          : `Today (${formatLong(today)}) is not ${kind}.`
      );
    }
  }, [holidays, asOf, coverage, shortName, kind]);

  if (!note) return null;
  return (
    <p className="answer-today" role="status">
      Live update: {note}
    </p>
  );
}
