/* eslint-disable @next/next/no-img-element -- event covers come from Luma's CDN at unknown hosts */
import Image from "next/image";
import { formatEventTime, type PublicEvent } from "@/lib/events/luma";

const FORMAT_LABEL = { online: "Online", "in-person": "In person", tba: "Format to be announced" };
const FALLBACK_COVERS = ["/photos/chai.jpg", "/photos/lights.jpg", "/photos/samosa.jpg", "/photos/diya.jpg"];

/** The same event always gets the same stand-in photo. */
function fallbackCover(id: string) {
  const sum = [...id].reduce((total, c) => total + c.charCodeAt(0), 0);
  return FALLBACK_COVERS[sum % FALLBACK_COVERS.length];
}

export function EventCard({
  event,
  past,
  eager,
}: {
  event: PublicEvent;
  past?: boolean;
  /** Set for cards visible without scrolling. */
  eager?: boolean;
}) {
  const loading = eager ? "eager" : "lazy";
  const when = formatEventTime(event);
  const full = event.spotsRemaining === 0;
  const canRegister = !past && event.registrationOpen;
  const checkout = { "data-luma-action": "checkout", "data-luma-event-id": event.id };

  return (
    <article className="flex flex-col overflow-hidden rounded-[2rem] bg-paper shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-blush">
        {event.coverUrl ? (
          <img src={event.coverUrl} alt="" loading={loading} className="size-full object-cover" />
        ) : (
          <Image src={fallbackCover(event.id)} alt="" fill loading={loading} sizes="(min-width: 1024px) 360px, 100vw" className="object-cover" />
        )}
        <div className="absolute left-3 top-3 rounded-2xl bg-paper px-3.5 py-2 text-center leading-none shadow-lift" aria-hidden="true">
          <span className="block text-[0.7rem] font-bold uppercase tracking-widest text-rani">{when.month}</span>
          <span className="mt-1 block font-display text-2xl font-extrabold">{when.day}</span>
        </div>
        {event.membersOnly && (
          <span className="absolute right-3 top-3 rounded-full bg-marigold px-3 py-1.5 text-xs font-bold text-night">Members only</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-1.5">
          {event.ages && <span className="chip !bg-blush">{event.ages}</span>}
          <span className="chip">{FORMAT_LABEL[event.format]}</span>
          {event.price && <span className="chip">{event.price}</span>}
          {event.requiresApproval && !past && <span className="chip">Host approval</span>}
          {full && !past && <span className="chip !text-rani">Full</span>}
        </div>
        <h3 className="text-2xl font-extrabold leading-tight">{event.name}</h3>
        <p className="text-sm text-muted">
          <time dateTime={event.startAt}>{when.date}</time>
          <br />
          {when.time}
          <br />
          {event.location}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-4 pt-2">
          {canRegister && (
            <a href={event.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-small" {...checkout}>
              {full ? "Join waitlist" : "Get a ticket"}
            </a>
          )}
          <a href={event.url} target="_blank" rel="noreferrer" className="text-sm font-bold text-rani underline-offset-4 hover:underline">
            View on Luma<span className="sr-only">: {event.name}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
