import type { Metadata, Viewport } from "next";
// next/font skida fontove pri buildu i servira ih s tvog domena.
// Nema poziva prema Googleu u pregledniku, pa ne pada PageSpeed ocjena.
import { Bebas_Neue, Barlow, Barlow_Condensed, Mrs_Saint_Delafield } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/siteUrl";

// Bebas Neue: uski masni naslovi, kao na njegovim objavama. Ima samo tezinu 400.
const barlowCondensed = Barlow_Condensed({
  weight: "600",
  subsets: ["latin", "latin-ext"],
  variable: "--font-barlow-condensed",
  display: "swap",
  preload: false,
});

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin", "latin-ext"], // latin-ext je OBAVEZAN zbog č, ć, š, ž, đ
  variable: "--font-bebas",
  display: "swap", // tekst se prikaze odmah, font se zamijeni kad stigne
});

// Barlow: tekst. 400 za obican, 600 za podebljan. Svaka tezina vise = veci fajl.
const barlow = Barlow({
  weight: ["400", "600"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-barlow",
  display: "swap",
});

const signature = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-mrs",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  // metadataBase: iz ovoga Next pravi pune linkove za Open Graph slike
  metadataBase: new URL(siteUrl),
  title: {
    default: "Adnan Gosto",
    template: "%s | Adnan Gosto",
  },
  description:
    "Online coaching, priprema natjecatelja i edukacija za trenere. Prijavi se kroz kratak upitnik.",
  openGraph: {
    type: "website",
    locale: "hr_HR",
    siteName: "Adnan Gosto",
  },
  twitter: { card: "summary_large_image" },
};

// Boja trake preglednika na mobitelu, da se stopi s crnom pozadinom.
export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Obje font varijable idu na <html> da budu dostupne svuda ispod.
    <html
      lang="hr"
      data-scroll-behavior="smooth"
      className={`${bebas.variable} ${barlow.variable} ${barlowCondensed.variable} ${signature.variable}`}
    >
      <body className="bg-brand-black text-brand-white antialiased">{children}</body>
    </html>
  );
}
