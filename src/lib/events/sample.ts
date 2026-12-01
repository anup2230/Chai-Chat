import type { PublicEvent } from "./luma";

/** Placeholder events for local design work. Never served by a production build. */
export function sampleEvents(now = new Date()): PublicEvent[] {
  const at = (daysAhead: number, hourUtc: number) => {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() + daysAhead);
    d.setUTCHours(hourUtc, 0, 0, 0);
    return d.toISOString();
  };
  const event = (
    id: number,
    name: string,
    days: number,
    format: PublicEvent["format"],
    location: string,
    price: string,
  ): PublicEvent => ({
    id: `sample-${id}`,
    name,
    startAt: at(days, 17),
    endAt: at(days, 19),
    timezone: "America/Chicago",
    coverUrl: null,
    url: "https://luma.com",
    format,
    location,
    price,
    requiresApproval: true,
    spotsRemaining: null,
    registrationOpen: true,
  });
  return [
    event(1, "Chai and Conversations: ages 26–34", 9, "in-person", "Dallas, TX", "Free"),
    event(2, "Virtual meet: doctors and healthcare", 16, "online", "Online", "Free"),
    event(3, "Garden mixer with families welcome", 30, "in-person", "Austin, TX", "$20.00"),
  ];
}
