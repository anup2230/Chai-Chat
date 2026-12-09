import type { Metadata } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const body = Nunito({ variable: "--font-body", subsets: ["latin"] });
const heading = Baloo_2({ variable: "--font-heading", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${site.name} · Biodata and events for Hindu and Indian singles`, template: `%s · ${site.name}` },
  description: site.description,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${body.variable} ${heading.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
