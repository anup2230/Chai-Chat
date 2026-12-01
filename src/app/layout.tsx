import type { Metadata } from "next";
import { DM_Sans, Fraunces, Tiro_Devanagari_Hindi } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const body = DM_Sans({ variable: "--font-body", subsets: ["latin"] });
const heading = Fraunces({ variable: "--font-heading", subsets: ["latin"] });
const devanagari = Tiro_Devanagari_Hindi({
  variable: "--font-devanagari",
  subsets: ["devanagari", "latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${body.variable} ${heading.variable} ${devanagari.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
