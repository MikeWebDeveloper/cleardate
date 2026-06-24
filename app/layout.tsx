import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { jsonLdScript, organizationJsonLd, websiteJsonLd } from "@/lib/jsonld";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript(organizationJsonLd()),
          }}
        />
        <header className="site-header">
          <Link href="/" className="brand">
            {SITE.name}
          </Link>
          <span className="brand-tag">{SITE.tagline}</span>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <p>
            {SITE.name} answers “is it a holiday?” with verified, sourced, dated
            calendar facts — by country, state and institution. These are calendar
            facts for planning, not legal or financial advice. Each page cites its
            official source and the date it was verified, and refuses to answer
            outside the years it actually holds.
          </p>
        </footer>
      </body>
    </html>
  );
}
