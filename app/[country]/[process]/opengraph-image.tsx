import { ImageResponse } from "next/og";
import { getCountry } from "@/data/holidays";
import { getProcess, processCountryPairs } from "@/data/processes";
import { SITE } from "@/lib/site";

// Per-page OG image: brand + the exact question this page answers. Generated at
// build time for every process × country pair (same grid as the page itself).
export const alt = `${SITE.name} deadline calculator`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const dynamicParams = false;

export function generateStaticParams() {
  return processCountryPairs();
}

export default async function Image({
  params,
}: {
  params: Promise<{ country: string; process: string }>;
}) {
  const { country, process } = await params;
  const c = getCountry(country);
  const p = getProcess(process);

  const question = c && p ? `${p.question} (${c.shortName})` : SITE.tagline;
  const isEstimate = !!p?.isEstimate;
  const mode = isEstimate
    ? "Estimate · not a deadline"
    : p?.dayType === "calendar"
    ? "Calendar days"
    : "Business days";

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
          {question}
        </div>

        <div style={{ display: "flex", alignItems: "center", fontSize: 28 }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 999,
              background: isEstimate
                ? "#2c2415"
                : p?.dayType === "calendar"
                ? "#221c33"
                : "#16202f",
              color: isEstimate
                ? "#e0b24a"
                : p?.dayType === "calendar"
                ? "#b9a3ef"
                : "#6ea0ff",
              fontWeight: 700,
            }}
          >
            {mode}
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
