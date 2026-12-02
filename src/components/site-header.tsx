import Link from "next/link";
import { site } from "@/lib/site";
import { Rings } from "./motifs";

export const NAV = [
  ["/#how", "How it works"],
  ["/events", "Events"],
  ["/membership", "Membership"],
  ["/faq", "FAQ"],
] as const;

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-1.5 sm:gap-2 ${className}`}>
      <Rings className="h-5 w-7 sm:h-6 sm:w-9" />
      <span className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">{site.name}</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-cream">
      <div className="shell flex flex-wrap items-center justify-between gap-x-3 py-3 md:gap-x-6">
        <Wordmark />
        <nav aria-label="Main" className="order-3 -mx-2 flex w-full flex-wrap md:order-2 md:ml-auto md:w-auto">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-2 py-2 text-sm font-bold text-ink/75 hover:text-rani md:px-3">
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
