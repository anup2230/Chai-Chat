import { z } from "zod";

/** The public-safe view of a Luma event. Join links and host details are never copied. */
export type PublicEvent = {
  id: string;
  name: string;
  startAt: string;
  endAt: string;
  timezone: string;
  coverUrl: string | null;
  url: string;
  format: "online" | "in-person" | "tba";
  location: string;
  price: string | null;
  requiresApproval: boolean;
  spotsRemaining: number | null;
  registrationOpen: boolean;
  city: string | null;
  /** Shown as "Ages 26–34", read from the event's Luma tags or its name. */
  ages: string | null;
  membersOnly: boolean;
};

const nullableString = z.string().nullish();

const entrySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  start_at: z.iso.datetime({ offset: true }),
  end_at: z.iso.datetime({ offset: true }),
  timezone: z.string().min(1),
  url: z.string().min(1),
  visibility: z.string(),
  cover_url: nullableString,
  location_type: nullableString,
  location_visibility: nullableString,
  geo_address_json: z
    .object({
      address: nullableString,
      city: nullableString,
      region: nullableString,
      city_state: nullableString,
    })
    .nullish(),
  display_price: z
    .object({ amount: z.number(), currency: z.string(), is_flexible: z.boolean().nullish() })
    .nullish(),
  require_approval: z.boolean().nullish(),
  spots_remaining: z.number().nullish(),
  registration_open: z.boolean().nullish(),
  tags: z.array(z.object({ name: z.string() })).nullish(),
});

export const listResponseSchema = z.object({
  entries: z.array(z.unknown()),
  has_more: z.boolean(),
  next_cursor: z.string().nullish(),
});

const ONLINE_TYPES = new Set(["discord", "meet", "twitch", "twitter", "youtube", "zoom"]);

function httpsUrl(value: string): string | null {
  try {
    const url = new URL(value, "https://luma.com/");
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function formatPrice(price: z.infer<typeof entrySchema>["display_price"]): string | null {
  if (!price) return null;
  if (price.amount === 0 && !price.is_flexible) return "Free";
  try {
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: price.currency.toUpperCase(),
    });
    // Luma sends minor units; the divisor depends on the currency (JPY has none).
    const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
    const amount = formatter.format(price.amount / 10 ** digits);
    return price.is_flexible ? `From ${amount}` : amount;
  } catch {
    return null;
  }
}

/** Finds an age range such as "Ages 26-34" or "Ages 40+" in any of the texts. */
export function ageRange(...texts: string[]): string | null {
  for (const text of texts) {
    const range = /\bages?\b[^\d]{0,12}(\d{2})\s*(?:-|–|—|to)\s*(\d{2})/i.exec(text);
    if (range) return `Ages ${range[1]}–${range[2]}`;
    const open = /\bages?\b[^\d]{0,12}(\d{2})\s*\+/i.exec(text);
    if (open) return `Ages ${open[1]}+`;
  }
  return null;
}

/** Returns null for anything that is malformed or not publicly visible. */
export function toPublicEvent(entry: unknown): PublicEvent | null {
  const parsed = entrySchema.safeParse(entry);
  if (!parsed.success || parsed.data.visibility !== "public") return null;
  const e = parsed.data;
  const url = httpsUrl(e.url);
  if (!url) return null;

  const format = ONLINE_TYPES.has(e.location_type ?? "")
    ? "online"
    : e.location_type === "offline"
      ? "in-person"
      : "tba";

  const geo = e.geo_address_json;
  const cityState = geo?.city_state || [geo?.city, geo?.region].filter(Boolean).join(", ");
  let location = "Location to be announced";
  if (format === "online") location = "Online";
  else if (format === "in-person") {
    // The street address is shown only when the host made it public.
    const street = e.location_visibility === "public" ? geo?.address : null;
    location =
      [street, cityState].filter(Boolean).join(" · ") || "Venue shared after registration";
  }

  return {
    id: e.id,
    name: e.name,
    startAt: e.start_at,
    endAt: e.end_at,
    timezone: e.timezone,
    coverUrl: e.cover_url ? httpsUrl(e.cover_url) : null,
    url,
    format,
    location,
    price: formatPrice(e.display_price),
    requiresApproval: e.require_approval ?? false,
    spotsRemaining: e.spots_remaining ?? null,
    registrationOpen: e.registration_open ?? true,
    city: format === "in-person" ? geo?.city || geo?.city_state?.split(",")[0].trim() || null : null,
    // Calendar tags are internal: only these two facts are taken from them.
    ages: ageRange(...(e.tags ?? []).map((t) => t.name), e.name),
    membersOnly: (e.tags ?? []).some((t) => /^members?([ -]only)?$/i.test(t.name.trim())),
  };
}

export function formatEventTime(event: Pick<PublicEvent, "startAt" | "endAt" | "timezone">) {
  const make = (options: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat("en-US", { ...options, timeZone: event.timezone });
    } catch {
      return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
    }
  };
  const start = new Date(event.startAt);
  const end = new Date(event.endAt);
  const time = make({ hour: "numeric", minute: "2-digit" });
  const zone = make({ timeZoneName: "short", hour: "numeric" })
    .formatToParts(start)
    .find((p) => p.type === "timeZoneName")?.value;
  return {
    month: make({ month: "short" }).format(start),
    day: make({ day: "numeric" }).format(start),
    date: make({ weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(start),
    time: `${time.format(start)} – ${time.format(end)}${zone ? ` ${zone}` : ""}`,
  };
}
