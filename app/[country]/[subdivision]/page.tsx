import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCountryScope,
  getSubdivision,
  institutionsOf,
  subdivisionParams,
} from "@/data/holidays";
import { ScopePage } from "@/components/ScopePage";
import { scopeQuestion } from "@/lib/answer";

export const dynamicParams = false;

// Every subdivision (state/region) we hold a verified scope for.
export function generateStaticParams() {
  return subdivisionParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; subdivision: string }>;
}): Promise<Metadata> {
  const { country, subdivision } = await params;
  const s = getSubdivision(country, subdivision);
  if (!s) return {};
  const path = `/${country}/${subdivision}`;
  const title = scopeQuestion(s).replace(/\?$/, "?");
  const insts = institutionsOf(s.subdivisionCode!);
  const description = `Is it a public holiday in ${s.shortName} today? Answer-first, verified against ${s.shortName} public-holiday data${insts.length > 0 ? `, with bank, court and government closures broken out` : ""} — never a guessed date.`;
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

export default async function SubdivisionPage({
  params,
}: {
  params: Promise<{ country: string; subdivision: string }>;
}) {
  const { country, subdivision } = await params;
  const s = getSubdivision(country, subdivision);
  const c = getCountryScope(country);
  if (!s || !c) notFound();

  const insts = institutionsOf(s.subdivisionCode!);

  return (
    <ScopePage
      scope={s}
      crumbs={[
        { name: "Home", url: "/" },
        { name: c.name, url: `/${c.slug}` },
        { name: s.name, url: `/${country}/${subdivision}` },
      ]}
      related={[
        {
          heading: `Institution closures in ${s.shortName}`,
          items: insts.map((inst) => ({
            name: scopeQuestion(inst).replace(/^Is it /, "").replace(/\?$/, ""),
            url: `/${country}/${subdivision}/${inst.institution}`,
          })),
        },
      ]}
    />
  );
}
