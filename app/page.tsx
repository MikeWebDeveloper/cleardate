import Link from "next/link";
import { COUNTRIES } from "@/data/holidays";
import { PROCESSES } from "@/data/processes";
import { SITE } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <h1>{SITE.tagline}</h1>
      <p className="lead">{SITE.description}</p>

      <h2>Common deadlines</h2>
      <ul className="cards">
        {PROCESSES.map((p) => (
          <li className="card" key={p.slug}>
            <Link href={`/${p.availableCountries[0]}/${p.slug}`}>
              {p.question}
            </Link>
            <p>{p.blurb}</p>
            <p className="muted">
              Available for:{" "}
              {p.availableCountries
                .map((c) => COUNTRIES.find((x) => x.slug === c)?.shortName ?? c)
                .join(", ")}
            </p>
          </li>
        ))}
      </ul>

      <h2>Countries we cover</h2>
      <ul className="cards">
        {COUNTRIES.map((c) => (
          <li className="card" key={c.slug}>
            <strong>{c.name}</strong>
            <p>
              {Object.keys(c.holidays).length} nationwide public holidays for{" "}
              {c.coverageYears[0]}
              {c.coverageYears[0] === c.coverageYears[1]
                ? ""
                : `–${c.coverageYears[1]}`}
              . Source:{" "}
              <a href={c.sourceUrl} rel="nofollow noopener">
                official
              </a>
              .
            </p>
          </li>
        ))}
      </ul>

      <p className="muted source">
        ClearDate computes deadlines from a verified, offline public-holiday
        dataset. Figures are typical timeframes for planning, not guarantees or
        legal/financial advice.
      </p>
    </>
  );
}
