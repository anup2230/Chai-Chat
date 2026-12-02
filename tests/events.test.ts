import { afterEach, describe, expect, it, vi } from "vitest";
import { getEvents } from "@/lib/events";
import { ageRange, formatEventTime, toPublicEvent } from "@/lib/events/luma";

// Shape follows GET /v1/calendars/events/list: entries are flat, not nested under "event".
const entry = (overrides: Record<string, unknown> = {}) => ({
  id: "evt-1",
  name: "Mixer",
  start_at: "2099-01-10T17:00:00.000Z",
  end_at: "2099-01-10T19:00:00.000Z",
  timezone: "America/Chicago",
  url: "https://luma.com/abc",
  visibility: "public",
  cover_url: "https://images.lumacdn.com/c.png",
  location_type: "offline",
  location_visibility: "guests-only",
  geo_address_json: { address: "1 Secret Street", city: "Dallas", region: "Texas", city_state: "Dallas, Texas" },
  meeting_url: "https://zoom.us/j/secret",
  submitted_by: { email: "host@example.com" },
  display_price: { amount: 2000, currency: "usd", is_flexible: false },
  require_approval: true,
  spots_remaining: 4,
  registration_open: true,
  access: "manage",
  ...overrides,
});

describe("toPublicEvent", () => {
  it("never copies join links, host details or a guests-only street address", () => {
    const text = JSON.stringify(toPublicEvent(entry()));
    expect(text).not.toMatch(/zoom\.us|host@example\.com|Secret Street/);
    expect(toPublicEvent(entry())).toMatchObject({ location: "Dallas, Texas", price: "$20.00", format: "in-person" });
  });

  it("shows the street when the host made it public", () => {
    expect(toPublicEvent(entry({ location_visibility: "public" }))?.location).toContain("1 Secret Street");
  });

  it.each(["private", "members-only"])("hides %s events", (visibility) => {
    expect(toPublicEvent(entry({ visibility }))).toBeNull();
  });

  it("labels online events and free tickets", () => {
    expect(toPublicEvent(entry({ location_type: "zoom", display_price: { amount: 0, currency: "usd" } }))).toMatchObject({
      format: "online",
      location: "Online",
      price: "Free",
    });
  });

  it("handles currencies without minor units", () => {
    expect(toPublicEvent(entry({ display_price: { amount: 500, currency: "jpy" } }))?.price).toBe("¥500");
  });

  it("reads city, ages and members-only without exposing other tags", () => {
    const event = toPublicEvent(entry({ tags: [{ name: "Ages 26-34" }, { name: "Members" }, { name: "internal: vip" }] }));
    expect(event).toMatchObject({ city: "Dallas", ages: "Ages 26–34", membersOnly: true });
    expect(JSON.stringify(event)).not.toContain("internal");
    expect(toPublicEvent(entry())).toMatchObject({ ages: null, membersOnly: false });
  });

  it("finds age ranges written in common ways", () => {
    expect(ageRange("Chai night (Ages 25 to 35)")).toBe("Ages 25–35");
    expect(ageRange("Mixer, ages: 40+")).toBe("Ages 40+");
    expect(ageRange("Stage 12-15 show")).toBeNull();
  });

  it("drops malformed entries and unsafe links", () => {
    expect(toPublicEvent({})).toBeNull();
    expect(toPublicEvent(entry({ url: "javascript:alert(1)" }))).toBeNull();
  });

  it("formats time in the event's own zone", () => {
    const when = formatEventTime(toPublicEvent(entry())!);
    expect(when.time).toBe("11:00 AM – 1:00 PM CST");
    expect(when.day).toBe("10");
  });
});

describe("getEvents", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

  it("sends the key, follows the cursor and filters hidden events", async () => {
    vi.stubEnv("LUMA_API_KEY", "test-key");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply({ entries: [entry()], has_more: true, next_cursor: "next" }))
      .mockResolvedValueOnce(
        reply({ entries: [entry({ id: "evt-2" }), entry({ id: "evt-3", visibility: "private" })], has_more: false }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getEvents("upcoming");

    expect(result.status).toBe("live");
    expect(result.events.map((e) => e.id)).toEqual(["evt-1", "evt-2"]);
    const [firstUrl, init] = fetchMock.mock.calls[0];
    expect(firstUrl).toContain("https://public-api.luma.com/v1/calendars/events/list?");
    expect(firstUrl).toContain("sort_direction=asc");
    expect(init.headers["x-luma-api-key"]).toBe("test-key");
    expect(fetchMock.mock.calls[1][0]).toContain("pagination_cursor=next");
  });

  it("reports an error instead of throwing", async () => {
    vi.stubEnv("LUMA_API_KEY", "bad");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply({}, 401)));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await getEvents()).toEqual({ status: "error", events: [] });
  });

  it("lists nothing, and calls nothing, without a key", async () => {
    vi.stubEnv("LUMA_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await getEvents()).toEqual({ status: "unconfigured", events: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
