import "server-only";
import { listResponseSchema, toPublicEvent, type PublicEvent } from "./luma";
import { sampleEvents } from "./sample";

const ENDPOINT = "https://public-api.luma.com/v1/calendars/events/list";
const REVALIDATE_SECONDS = 300;
const MAX_PAGES = 4;

export type EventsResult = {
  /** `sample` appears only outside production when no API key is set. */
  status: "live" | "sample" | "unconfigured" | "error";
  events: PublicEvent[];
};

export const calendarUrl = process.env.LUMA_CALENDAR_URL || null;

export async function getEvents(when: "upcoming" | "past" = "upcoming"): Promise<EventsResult> {
  const apiKey = process.env.LUMA_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") return { status: "unconfigured", events: [] };
    return { status: "sample", events: when === "upcoming" ? sampleEvents() : [] };
  }

  // Rounded to the cache window so identical requests share one cached response.
  const windowMs = REVALIDATE_SECONDS * 1000;
  const now = new Date(Math.floor(Date.now() / windowMs) * windowMs);
  // Look back a day so an event that is in progress stays listed as upcoming.
  const boundary = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

  try {
    const events: PublicEvent[] = [];
    let cursor: string | null | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      const params = new URLSearchParams({
        sort_column: "start_at",
        sort_direction: when === "upcoming" ? "asc" : "desc",
        pagination_limit: "50",
      });
      params.set(when === "upcoming" ? "after" : "before", when === "upcoming" ? boundary : now.toISOString());
      if (cursor) params.set("pagination_cursor", cursor);

      const response = await fetch(`${ENDPOINT}?${params}`, {
        headers: { "x-luma-api-key": apiKey, accept: "application/json" },
        next: { revalidate: REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`Luma responded ${response.status}`);
      const body = listResponseSchema.parse(await response.json());
      for (const entry of body.entries) {
        const event = toPublicEvent(entry);
        if (event) events.push(event);
      }
      cursor = body.next_cursor;
      if (!body.has_more || !cursor) break;
    }

    const filtered = events.filter((e) => {
      const ended = new Date(e.endAt).getTime() < Date.now();
      return when === "upcoming" ? !ended : ended;
    });
    return { status: "live", events: filtered };
  } catch (error) {
    console.error("Could not load Luma events:", error instanceof Error ? error.message : error);
    return { status: "error", events: [] };
  }
}
