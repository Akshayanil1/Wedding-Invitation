import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { invite } from "@/config/invite";
import "./globals.css";

// Display face — names, dates, section headings (editorial serif).
const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

// Sans — body copy, labels, form, buttons (Manrope 400–600).
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

// TODO: replace with the real Vercel URL (set SITE_URL env var on deploy).
const metadataBase = new URL(
  process.env.SITE_URL || "https://calvin-and-pooja.example.com"
);

// City, derived from the config venue address ("… , Kochi, Kerala …").
const city = invite.venue.address.split(",")[1]?.trim() ?? "";

const pageTitle = `${invite.couple.display} — Wedding Invitation, ${invite.wedding.label}`;
const pageDescription = `${invite.hero.opening}, ${invite.couple.groom.name} and ${invite.couple.bride.name} invite you to celebrate their wedding in ${city} on ${invite.wedding.label}.`;

export const metadata: Metadata = {
  metadataBase,
  title: pageTitle,
  description: pageDescription,
  applicationName: invite.couple.display,
  authors: { name: invite.couple.display },
  alternates: { canonical: "/" },
  formatDetection: null,
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    type: "website",
    locale: "en_US",
    siteName: invite.couple.display,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${manrope.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="skip-link font-sans text-sm tracking-wide"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
