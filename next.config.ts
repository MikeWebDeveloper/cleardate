import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // All programmatic pages are statically generated from the offline holiday
  // dataset (data/holidays.ts) — no runtime data source, no external API.
  reactStrictMode: true,
};

export default nextConfig;
