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
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vauclère, perfumería mineral de Grasse",
    template: "%s | Vauclère",
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Vauclère",
    title: "Vauclère, perfumería mineral de Grasse",
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#d8ddd9",
  colorScheme: "light",
};

// Runs before first paint: lets CSS hide intro elements only when motion is allowed.
const motionScript = `try{document.documentElement.classList.add(matchMedia('(prefers-reduced-motion: no-preference)').matches?'motion-ok':'motion-reduce')}catch(e){}`;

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
    <html lang="es" suppressHydrationWarning className={`${marcellus.variable} ${hanken.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
