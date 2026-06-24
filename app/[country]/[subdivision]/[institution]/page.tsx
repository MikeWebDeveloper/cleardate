import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCountryScope,
  getInstitution,
  getSubdivision,
  institutionParams,
  institutionsOf,
} from "@/data/holidays";
import { ScopePage } from "@/components/ScopePage";
import { scopeQuestion } from "@/lib/answer";

export const dynamicParams = false;

// Every institution closure calendar we hold a verified scope for. No empty
// institution pages — we only render where the calendar is sourced + verified.
export function generateStaticParams() {
  return institutionParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; subdivision: string; institution: string }>;
}): Promise<Metadata> {
  const { country, subdivision, institution } = await params;
  const s = getInstitution(country, subdivision, institution);
  if (!s) return {};
  const path = `/${country}/${subdivision}/${institution}`;
  const title = scopeQuestion(s).replace(/\?$/, "?");
  const description = `${title} Answer-first and verified against the official ${s.name} closure schedule (${s.sourceUrl}). We won’t guess outside ${s.coverageYears[0]}–${s.coverageYears[1]}.`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "ClearDate",
      type: "website",
    },
  };
}

export default async function InstitutionPage({
  params,
}: {
  params: Promise<{ country: string; subdivision: string; institution: string }>;
}) {
  const { country, subdivision, institution } = await params;
  const s = getInstitution(country, subdivision, institution);
  const sub = getSubdivision(country, subdivision);
  const c = getCountryScope(country);
  if (!s || !sub || !c) notFound();

  // Sibling institutions in the same region (internal linking).
  const siblings = institutionsOf(s.subdivisionCode!).filter(
    (i) => i.institution !== s.institution
  );

  return (
    <ScopePage
      scope={s}
      crumbs={[
        { name: "Home", url: "/" },
        { name: c.name, url: `/${c.slug}` },
        { name: sub.name, url: `/${country}/${subdivision}` },
        {
          name: institutionLabel(institution),
          url: `/${country}/${subdivision}/${institution}`,
        },
      ]}
      related={[
        {
          heading: `Other ${sub.shortName} closures`,
          items: [
            {
              name: `Is it a public holiday in ${sub.shortName} today?`,
              url: `/${country}/${subdivision}`,
            },
            ...siblings.map((i) => ({
              name: scopeQuestion(i).replace(/^Is it /, "").replace(/\?$/, ""),
              url: `/${country}/${subdivision}/${i.institution}`,
            })),
          ],
        },
      ]}
    />
  );
}

function institutionLabel(inst: string): string {
  switch (inst) {
    case "bank":
      return "Banks";
    case "court":
      return "Courts";
    case "school":
      return "Schools";
    case "government":
      return "State government";
    default:
      return inst;
  }
}
