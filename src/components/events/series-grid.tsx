import Image from "next/image";
import Link from "next/link";
import { formatDay, isoDay, listingFor, nextMixAndMingle, SERIES } from "@/lib/events/series";
import { LumaCheckout } from "./luma-checkout";

/** The recurring lineup. Shown whether or not Luma has dated events yet. */
export function SeriesGrid({ eager }: { eager?: boolean }) {
  const next = nextMixAndMingle();
  const listing = listingFor(next);
  return (
    <>
      <ul className="grid gap-6 md:grid-cols-2">
        {SERIES.map((series) => {
          const register = series.monthly ? listing : null;
          return (
            <li key={series.name} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="relative aspect-[4/3] bg-blush">
                <Image src={series.photo} alt="" fill loading={eager ? "eager" : "lazy"} sizes="(min-width: 768px) 360px, 100vw" className="object-cover" />
                <p className="absolute bottom-3 left-3 -rotate-3 rounded-full border-2 border-ink bg-marigold px-4 py-0.5 font-display text-2xl font-bold text-ink">
                  ${series.price}
                </p>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6">
                {series.ages && <p><span className="chip !bg-blush">{series.ages}</span></p>}
                <h3 className="text-2xl leading-tight">{series.name}</h3>
                <p className="text-muted">{series.blurb}</p>
                <p className="font-medium">{series.schedule}</p>
                {series.monthly && (
                  <p className="text-sm text-muted">
                    Next: <time dateTime={isoDay(next)}>{formatDay(next)}</time>
                    {register && (
                      <>
                        <br />
                        {register.time}
                        <br />
                        {register.venue}
                      </>
                    )}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-2">
                  {register ? (
                    <a
                      href={register.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary btn-small"
                      data-luma-action="checkout"
                      data-luma-event-id={register.eventId}
                    >
                      Register<span className="sr-only"> for {series.name}</span>
                    </a>
                  ) : (
                    <Link href="/create" className="btn btn-primary btn-small">
                      Get invited<span className="sr-only"> to {series.name}</span>
                    </Link>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {listing && <LumaCheckout />}
    </>
  );
}
