// Server-rendered answer-first card. The yes/no + reason + next-occurrence is
// plain HTML text (the citable fact AI Overviews quote), carrying the date it is
// true for. A small client enhancement (TodayUpgrade) appends a live note if the
// visitor loads on a later day — never replacing the server fact, only adding to it.

import type { ResolvedAnswer } from "@/lib/answer";
import type { Scope } from "@/data/holidays";
import { formatLong } from "@/lib/businessDays";
import { TodayUpgrade } from "./TodayUpgrade";

export function AnswerCard({
  scope,
  answer,
}: {
  scope: Scope;
  answer: ResolvedAnswer;
}) {
  const verdict = answer.outOfRange
    ? "unknown"
    : answer.isHoliday
      ? "yes"
      : "no";

  return (
    <section className="answer" data-verdict={verdict} aria-live="polite">
      <p className="answer-verdict">
        {answer.outOfRange ? "We won’t guess" : answer.isHoliday ? "Yes" : "No"}
      </p>
      <p className="answer-body">
        {answer.outOfRange ? (
          <>
            {answer.raw.ok ? null : answer.raw.message}
          </>
        ) : answer.isHoliday ? (
          <>
            <strong>{formatLong(answer.asOf)}</strong> is{" "}
            <strong>{answer.holidayName}</strong>
            {scope.institution === "public" ? "" : ` for ${institutionNoun(scope)}`}{" "}
            in {regionName(scope)}.
          </>
        ) : (
          <>
            <strong>{formatLong(answer.asOf)}</strong> is not{" "}
            {institutionPhrase(scope)} in {regionName(scope)}.
            {answer.next ? (
              <>
                {" "}
                The next {scope.shortName} holiday is{" "}
                <strong>{answer.next.name}</strong>,{" "}
                {formatLong(answer.next.date)}{" "}
                <span className="answer-away">
                  (
                  {answer.next.daysAway === 0
                    ? "today"
                    : answer.next.daysAway === 1
                      ? "tomorrow"
                      : `${answer.next.daysAway} days away`}
                  )
                </span>
                .
              </>
            ) : null}
          </>
        )}
      </p>
      <p className="answer-asof">
        Answer as of {formatLong(answer.asOf)}.
      </p>
      <TodayUpgrade
        holidays={scope.holidays}
        asOf={answer.asOf}
        coverage={scope.coverageYears}
        shortName={scope.shortName}
        kind={institutionPhrase(scope)}
      />
      <p className="answer-source">
        Source:{" "}
        <a href={scope.sourceUrl} rel="nofollow noopener">
          official
        </a>{" "}
        · verified {scope.verifiedAt} · coverage {scope.coverageYears[0]}–
        {scope.coverageYears[1]}.
      </p>
    </section>
  );
}

function institutionPhrase(scope: Scope): string {
  switch (scope.institution) {
    case "bank":
      return "a bank holiday";
    case "court":
      return "a court holiday";
    case "school":
      return "a school holiday";
    case "government":
      return "a government holiday";
    default:
      return "a public holiday";
  }
}

function institutionNoun(scope: Scope): string {
  switch (scope.institution) {
    case "bank":
      return "banks";
    case "court":
      return "courts";
    case "school":
      return "schools";
    case "government":
      return "state government offices";
    default:
      return "the public";
  }
}

/** The clean region name (drops the trailing institution role from scope.name). */
function regionName(scope: Scope): string {
  return scope.name.replace(/\s+—\s+.*$/, "").trim();
}
