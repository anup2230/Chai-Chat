import Link from "next/link";
import { site } from "@/lib/site";
import { Wordmark } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-line bg-sand/60">
      <div className="shell flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Wordmark />
          <p className="mt-2 max-w-sm text-sm text-muted">{site.tagline}.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link href="/events" className="hover:text-maroon">Events</Link>
          <Link href="/biodata/edit" className="hover:text-maroon">Create a biodata</Link>
          <Link href="/privacy" className="hover:text-maroon">Privacy</Link>
        </nav>
      </div>
    </footer>
  );
}
