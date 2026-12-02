import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { EventCard } from "@/components/events/event-card";
import { LumaCalendar } from "@/components/events/luma-calendar";
import { LumaCheckout } from "@/components/events/luma-checkout";
import { SeriesGrid } from "@/components/events/series-grid";
import { Page } from "@/components/page";
import { calendarUrl, getEvents } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "Monthly mixers, seasonal gatherings and a twice-yearly gala for Hindu and Indian singles.",
};

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  await connection();
  const params = await searchParams;
  const when = params.when === "past" ? "past" : "upcoming";
  const { status, events } = await getEvents(when);

  const cities = [...new Set(events.flatMap((e) => (e.city ? [e.city] : [])))].sort();
  const places = [["", "Everywhere"], ...cities.map((c) => [c, c]), ...(events.some((e) => e.format === "online") ? [["online", "Online"]] : [])];
  const place = places.find(([key]) => key === params.where)?.[0] ?? "";
  const shown = place ? events.filter((e) => (place === "online" ? e.format === "online" : e.city === place)) : events;

  const href = (nextWhen: string, nextPlace: string) => {
    const query = new URLSearchParams();
    if (nextWhen === "past") query.set("when", "past");
    if (nextPlace) query.set("where", nextPlace);
    return query.size ? `/events?${query}` : "/events";
  };
  const tab = "rounded-full px-4 py-2 text-sm font-bold text-muted aria-[current=page]:bg-night aria-[current=page]:text-white";

  return (
    <Page>
      <div className="shell py-12">
        <p className="eyebrow">Events</p>
        <h1 className="title mt-3">Come for the chai. Stay for the chemistry.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          A monthly mixer, a gathering every season and a gala twice a year. Tickets are handled by Luma.
        </p>

        {status === "live" && (
          <section aria-label="Dated events" className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <nav aria-label="Time" className="flex gap-1 rounded-full bg-paper p-1 shadow-lift">
                {(["upcoming", "past"] as const).map((key) => (
                  <Link key={key} href={href(key, "")} aria-current={when === key ? "page" : undefined} className={`${tab} capitalize`}>
                    {key}
                  </Link>
                ))}
              </nav>
              {places.length > 2 && (
                <nav aria-label="Location" className="flex flex-wrap gap-1 rounded-3xl bg-paper p-1 shadow-lift">
                  {places.map(([key, label]) => (
                    <Link key={key} href={href(when, key)} aria-current={place === key ? "page" : undefined} className={tab}>
                      {label}
                    </Link>
                  ))}
                </nav>
              )}
            </div>
            {shown.length > 0 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((event, i) => (
                  <EventCard key={event.id} event={event} eager={i < 3} past={when === "past"} />
                ))}
              </div>
            ) : (
              <p className="card mt-8 text-center text-muted">No {when} dates listed yet.</p>
            )}
          </section>
        )}

        {status === "error" && (
          <p role="status" className="card mt-8 text-center text-muted">
            We couldn&rsquo;t load the dated listings just now. Please try again shortly.
          </p>
        )}

        <section aria-labelledby="lineup" className="mt-12">
          <h2 id="lineup" className="mb-6 text-3xl font-extrabold">The lineup</h2>
          <SeriesGrid eager={status !== "live"} />
        </section>

        <section aria-labelledby="calendar" className="mt-14">
          <h2 id="calendar" className="mb-6 text-3xl font-extrabold">Event calendar</h2>
          <LumaCalendar />
        </section>

        <p className="mt-8 text-center">
          <a href={calendarUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">See the full calendar on Luma</a>
        </p>
      </div>
      {status === "live" && <LumaCheckout />}
    </Page>
  );
}
