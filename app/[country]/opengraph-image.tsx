import { ImageResponse } from "next/og";
import { COUNTRY_SLUGS, getCountry } from "@/data/holidays";
import { processesForCountry } from "@/data/processes";
import { SITE } from "@/lib/site";

// Per-country OG image: brand + the country/scope this index page covers, and
// how many verified deadline calculators it lists. Generated at build time for
// every country (same set as the page itself).
export const alt = `${SITE.name} deadline calculators`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const dynamicParams = false;

export function generateStaticParams() {
  return COUNTRY_SLUGS.map((country) => ({ country }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  const c = getCountry(country);

  const heading = c ? `${c.name} deadline calculators` : SITE.tagline;
  const count = c ? processesForCountry(c.slug).length : 0;
  const tag = c
    ? `${count} calculator${count === 1 ? "" : "s"} · ${c.shortName}`
    : "By country";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background: "#0e1117",
          color: "#e9edf4",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: "#6ea0ff",
            fontSize: 38,
            fontWeight: 700,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 13,
              background: "#1d5fd8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 18,
            }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 12.5l5 5L20 6.5"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {SITE.name}
        </div>

        <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.12 }}>
          {heading}
        </div>

        <div style={{ display: "flex", alignItems: "center", fontSize: 28 }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 999,
              background: "#16202f",
              color: "#6ea0ff",
              fontWeight: 700,
            }}
          >
            {tag}
          </div>
          <div style={{ color: "#9aa4b3", marginLeft: 24 }}>
            Verified holiday data — never a guessed date.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
