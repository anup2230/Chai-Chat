import Link from "next/link";
import { getSession } from "@/lib/session";
import { site } from "@/lib/site";
import { Rings } from "./motifs";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
      <Rings className="h-6 w-9 text-sindoor" />
      <span className="font-display text-2xl font-semibold tracking-tight">{site.name}</span>
      <span className="font-deva text-lg opacity-55" lang="hi" aria-hidden="true">
        {site.nameNative}
      </span>
    </Link>
  );
}

export async function SiteHeader() {
  const session = await getSession();
  const link = "rounded-full px-3 py-2 text-sm font-medium text-ink/80 hover:text-maroon";
  return (
    <header className="no-print border-b border-line/70 bg-ivory">
      <div className="shell flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
        <Wordmark />
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link href="/events" className={link}>Events</Link>
          {session ? (
            <>
              <Link href="/biodata" className={`${link} hidden sm:block`}>My biodata</Link>
              <Link href="/dashboard" className="btn btn-primary ml-1">Dashboard</Link>
            </>
          ) : (
            <>
              <Link href="/#how" className={`${link} hidden sm:block`}>How it works</Link>
              <Link href="/sign-in" className="btn btn-primary ml-1">Sign in</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
