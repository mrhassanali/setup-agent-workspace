import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { SkipLink } from "@/components/common/skip-link";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/config/site";
import { hero } from "@/content/landing";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

// Open Graph and Twitter images come from `opengraph-image.tsx` / `twitter-image.tsx`;
// the favicon comes from `icon.svg` (Next.js file conventions). All text comes from
// site config and landing content.
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name}: ${hero.headline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name}: ${hero.headline}`,
    description: siteConfig.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name}: ${hero.headline}`,
    description: siteConfig.description,
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="font-sans antialiased">
        <SkipLink />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
