import Link from "next/link";
import { NAV, Wordmark } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="shell flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Wordmark />
          <p className="mt-2 max-w-sm text-sm text-muted">Biodata and events for Hindu and Indian singles.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
          {[...NAV, ["/privacy", "Privacy"], ["/terms", "Terms"]].map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-rani">{label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
