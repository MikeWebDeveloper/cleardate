import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// Default OG image for the home page (and any route without its own). Brand +
// tagline. Lightweight: solid background, system font, no external assets.
export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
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
            fontSize: 40,
            fontWeight: 700,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#1d5fd8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 20,
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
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
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>
          {SITE.tagline}
        </div>
        <div style={{ fontSize: 30, color: "#9aa4b3", marginTop: 28 }}>
          Public, bank, court and government holidays — by country, state and
          institution. Verified, sourced, dated.
        </div>
      </div>
    ),
    { ...size }
  );
}
