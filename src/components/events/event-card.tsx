/* eslint-disable @next/next/no-img-element -- event covers come from Luma's CDN at unknown hosts */
import { Mandala } from "@/components/motifs";
import { formatEventTime, type PublicEvent } from "@/lib/events/luma";

const FORMAT_LABEL = { online: "Online", "in-person": "In person", tba: "Format to be announced" };

export function EventCard({ event, sample, past }: { event: PublicEvent; sample?: boolean; past?: boolean }) {
  const when = formatEventTime(event);
  const full = event.spotsRemaining === 0;
  const canRegister = !past && event.registrationOpen;
  // Sample events have no real Luma page, so they get no checkout hooks.
  const checkout = sample ? {} : { "data-luma-action": "checkout", "data-luma-event-id": event.id };

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-line bg-paper transition hover:shadow-lift">
      <div className="relative aspect-[16/9] overflow-hidden bg-plum">
        {event.coverUrl ? (
          <img src={event.coverUrl} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <Mandala className="absolute -right-12 -top-16 w-72 text-marigold/50" />
        )}
        <div className="absolute bottom-3 left-3 rounded-2xl bg-paper px-3.5 py-2 text-center leading-none shadow-lift" aria-hidden="true">
          <span className="block text-[0.7rem] font-bold uppercase tracking-widest text-sindoor">{when.month}</span>
          <span className="mt-1 block font-display text-2xl font-semibold">{when.day}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-1.5">
          <span className="chip">{FORMAT_LABEL[event.format]}</span>
          {event.price && <span className="chip">{event.price}</span>}
          {event.requiresApproval && !past && <span className="chip">Host approval</span>}
          {full && !past && <span className="chip !text-sindoor">Full</span>}
          {sample && <span className="chip !border-sindoor/40 !text-sindoor">Sample</span>}
        </div>
        <h3 className="text-xl font-semibold leading-snug">{event.name}</h3>
        <p className="text-sm text-muted">
          <time dateTime={event.startAt}>{when.date}</time>
          <br />
          {when.time}
          <br />
          {event.location}
        </p>
        <div className="mt-auto flex items-center gap-4 pt-2">
          {sample ? (
            <span className="text-sm text-muted">Registration appears for real events.</span>
          ) : (
            <>
              {canRegister && (
                <a href={event.url} target="_blank" rel="noreferrer" className="btn btn-primary" {...checkout}>
                  {full ? "Join waitlist" : "Register"}
                </a>
              )}
              <a href={event.url} target="_blank" rel="noreferrer" className="btn btn-quiet px-0">
                View on Luma<span className="sr-only">: {event.name}</span>
              </a>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
