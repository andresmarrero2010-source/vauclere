import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Marcellus } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "Perfumería mineral de Grasse. Tres perfumes compuestos a partir de sal, esquisto y tiza, en frascos de cristal tallados a mano.";

export const metadata: Metadata = {
  // Origin only: file-based images (opengraph-image.png) already carry the base path,
  // so a base URL with /<repo> in it would repeat it. Page URLs below are absolute.
  metadataBase: new URL(new URL(siteUrl).origin),
  title: {
    default: "Vauclère, perfumería mineral de Grasse",
    template: "%s | Vauclère",
  },
  description,
  alternates: { canonical: `${siteUrl}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Vauclère",
    title: "Vauclère, perfumería mineral de Grasse",
    description,
    url: `${siteUrl}/`,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
  colorScheme: "light",
};

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Vauclère",
  url: siteUrl,
  description,
  address: { "@type": "PostalAddress", addressLocality: "Grasse", addressCountry: "FR" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${marcellus.variable} ${hanken.variable} antialiased`}>
      <body>
        {children}
        {/*
          Structured data lives in <body>, not an explicit <head>: an explicit head child
          must hydrate in place, which breaks when the page is embedded in another
          document (as the published Artifact is). Search engines read it from either.
        */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }} />
      </body>
    </html>
  );
}
