import Link from "next/link";
import { site } from "@/lib/site";
import { Rings } from "./motifs";

export const NAV = [
  ["/#how", "How it works"],
  ["/events", "Events"],
  ["/faq", "FAQ"],
] as const;

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-1.5 sm:gap-2 ${className}`}>
      <Rings className="h-5 w-7 sm:h-6 sm:w-9" />
      <span className="font-display text-2xl font-extrabold leading-none tracking-tight sm:text-[1.7rem]">{site.name}</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/90 backdrop-blur">
      <div className="shell flex flex-wrap items-center justify-between gap-x-3 py-3 md:gap-x-6">
        <Wordmark />
        <nav aria-label="Main" className="order-3 -mx-2 flex w-full flex-wrap md:order-2 md:ml-auto md:w-auto">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-1.5 text-sm font-bold text-ink/75 transition-colors hover:bg-blush hover:text-rani-dark">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/create" className="btn btn-primary btn-small order-2 max-sm:px-3.5 md:order-3">
          Create my biodata
        </Link>
      </div>
    </header>
  );
}
