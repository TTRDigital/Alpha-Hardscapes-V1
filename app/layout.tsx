import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, Sora } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// Headings: Sora (bold, tight). One word per main heading in Instrument Serif italic. Body: Inter.
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap", weight: ["500", "600", "700"] });
const accent = Instrument_Serif({ subsets: ["latin"], variable: "--font-accent", display: "swap", weight: "400", style: "italic" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Alpha Hardscapes", template: "%s" },
  icons: { icon: [{ url: "/images/brand/favicon.ico" }, { url: "/images/brand/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/images/brand/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0b0f0d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} ${accent.variable}`}>
      <body>{children}</body>
    </html>
  );
}
