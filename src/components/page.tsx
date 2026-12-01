import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="print-bare flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
