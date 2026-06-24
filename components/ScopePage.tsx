// Shared answer-first leaf page for any Scope (country / subdivision /
// institution). Order matches the spec: H1 = the exact question, then the
// server-rendered answer, scope note, this year's table, optional date-checker,
// related links, and the sourced footer. All JSON-LD restates only on-page facts.

import Link from "next/link";
import type { Scope } from "@/data/holidays";
import { resolveAnswer, scopeQuestion } from "@/lib/answer";
import { BUILD_TODAY } from "@/lib/site";
import { AnswerCard } from "./AnswerCard";
import { HolidayTable } from "./HolidayTable";
import { DateChecker } from "./DateChecker";
import {
  breadcrumbJsonLd,
  datasetJsonLd,
  jsonLdScript,
  qaPageJsonLd,
} from "@/lib/jsonld";

export function ScopePage({
  scope,
  crumbs,
  related,
}: {
  scope: Scope;
  /** Breadcrumb trail {name, url} in order, ending at this scope. */
  crumbs: { name: string; url: string }[];
  /** Related links (sibling institutions / regions). */
  related?: { heading: string; items: { name: string; url: string }[] }[];
}) {
  const answer = resolveAnswer(scope, BUILD_TODAY);
  const question = scopeQuestion(scope);
  const path = crumbs[crumbs.length - 1]!.url;
  const year = Number(BUILD_TODAY.slice(0, 4));
  const nextYear = year + 1;
  const hasNextYear =
    nextYear >= scope.coverageYears[0] && nextYear <= scope.coverageYears[1];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            qaPageJsonLd({
              question,
              answer: answer.text,
              url: path,
              verifiedAt: scope.verifiedAt,
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(datasetJsonLd(scope)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(breadcrumbJsonLd(crumbs)),
        }}
      />

      <p className="crumbs">
        {crumbs.map((c, i) => (
          <span key={c.url}>
            {i > 0 ? " / " : null}
            {i < crumbs.length - 1 ? (
              <Link href={c.url}>{c.name}</Link>
            ) : (
              c.name
            )}
          </span>
        ))}
      </p>

      <h1>{question}</h1>

      <AnswerCard scope={scope} answer={answer} />

      <h2>What this list covers</h2>
      <p className="muted">{scope.scopeNote}</p>

      <h2>
        {scope.shortName} holidays in {year}
      </h2>
      <HolidayTable scope={scope} year={year} />

      {hasNextYear ? (
        <>
          <h2>
            {scope.shortName} holidays in {nextYear}
          </h2>
          <HolidayTable scope={scope} year={nextYear} />
        </>
      ) : null}

      <h2>Check another date</h2>
      <DateChecker
        scope={{
          shortName: scope.shortName,
          name: scope.name,
          institution: scope.institution,
          weekend: scope.weekend,
          coverageYears: scope.coverageYears,
          holidays: scope.holidays,
        }}
      />

      {related?.map((group) =>
        group.items.length > 0 ? (
          <section key={group.heading}>
            <h2>{group.heading}</h2>
            <ul className="cards">
              {group.items.map((it) => (
                <li className="card" key={it.url}>
                  <Link href={it.url}>{it.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      )}

      <p className="source">
        Holiday data source for {scope.name}:{" "}
        <a href={scope.sourceUrl} rel="nofollow noopener">
          {scope.sourceUrl}
        </a>{" "}
        (verified {scope.verifiedAt}). Coverage: {scope.coverageYears[0]}–
        {scope.coverageYears[1]}. These are verified calendar facts for planning,
        not legal or financial advice.
      </p>
    </>
  );
}
