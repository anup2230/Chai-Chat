import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { EventCard } from "@/components/events/event-card";
import { LumaCheckout } from "@/components/events/luma-checkout";
import { Page } from "@/components/page";
import { calendarUrl, getEvents } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming gatherings for Hindu and Indian singles, online and in person.",
};

const FORMATS = [
  ["", "All"],
  ["in-person", "In person"],
  ["online", "Online"],
] as const;

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  await connection();
  const params = await searchParams;
  const when = params.when === "past" ? "past" : "upcoming";
  const format = FORMATS.find(([key]) => key === params.format)?.[0] ?? "";
  const { status, events } = await getEvents(when);
  const shown = format ? events.filter((e) => e.format === format) : events;

  const href = (nextWhen: string, nextFormat: string) => {
    const query = new URLSearchParams();
    if (nextWhen === "past") query.set("when", "past");
    if (nextFormat) query.set("format", nextFormat);
    return query.size ? `/events?${query}` : "/events";
  };
  const tab =
    "rounded-full px-4 py-2 text-sm font-semibold text-muted aria-[current=page]:bg-maroon aria-[current=page]:text-paper";

  return (
    <Page>
      <div className="shell py-12">
        <p className="eyebrow">Gatherings</p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Meet in the room, not just on a screen</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Hosted meet-ups, mixers and virtual rounds. Registration and tickets are handled by Luma.
        </p>

        {status === "sample" && (
          <p role="note" className="mt-6 rounded-2xl border border-marigold bg-marigold/15 p-4 text-sm">
            <strong>Sample events.</strong> Set <code>LUMA_API_KEY</code> to show your Luma calendar.
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Time" className="flex gap-1 rounded-full border border-line bg-paper p-1">
            {(["upcoming", "past"] as const).map((key) => (
              <Link key={key} href={href(key, format)} aria-current={when === key ? "page" : undefined} className={`${tab} capitalize`}>
                {key}
              </Link>
            ))}
          </nav>
          <nav aria-label="Format" className="flex gap-1 rounded-full border border-line bg-paper p-1">
            {FORMATS.map(([key, label]) => (
              <Link key={key} href={href(when, key)} aria-current={format === key ? "page" : undefined} className={tab}>
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {shown.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((event) => (
              <EventCard key={event.id} event={event} sample={status === "sample"} past={when === "past"} />
            ))}
          </div>
        ) : (
          <div className="card mt-8 text-center">
            <h2 className="text-2xl font-semibold">
              {status === "error"
                ? "Events are taking a moment"
                : status === "unconfigured"
                  ? "Events are coming soon"
                  : `No ${when} events${format ? " in this format" : ""} yet`}
            </h2>
            <p className="mt-2 text-muted">
              {status === "error"
                ? "We couldn't reach the events calendar. Please try again shortly."
                : "Check back soon for new dates."}
            </p>
          </div>
        )}

        {calendarUrl && (
          <p className="mt-10 text-center">
            <a href={calendarUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
              See the full calendar on Luma
            </a>
          </p>
        )}
      </div>
      {status === "live" && <LumaCheckout />}
    </Page>
  );
}
