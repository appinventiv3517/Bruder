import type { Metadata, Viewport } from "next";
import "@fontsource/tenor-sans/400.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "./globals.css";
import { RegionProvider } from "@/components/RegionProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Subscribe } from "@/components/Subscribe";
import { ScrollFX } from "@/components/ScrollFX";

export const metadata: Metadata = {
  metadataBase: new URL("https://example.invalid"),
  title: {
    default: "Bruder RV | Off-road trailers and campers",
    template: "%s | Bruder RV",
  },
  description:
    "Explore the Bruder range, compare models, configure a build and check it against your tow vehicle. Prototype with demo data.",
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: "Bruder RV" },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <RegionProvider>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Subscribe />
          <Footer />
          <ScrollFX />
        </RegionProvider>
      </body>
    </html>
  );
}
