/** The recurring events. Dated listings and tickets come from Luma; keep prices matching. */
export type Series = {
  name: string;
  /** Ticket price in US dollars. */
  price: number;
  schedule: string;
  ages: string | null;
  blurb: string;
  photo: string;
  /** Marks the series whose next date is worked out from the first-Friday rule. */
  monthly?: boolean;
};

export const SERIES: readonly Series[] = [
  {
    name: "Mix & Mingle",
    price: 10,
    schedule: "First Friday of every month",
    ages: "Ages 21–35",
    blurb: "Mix, mingle and network, with games, karaoke and dancing.",
    photo: "/photos/chai.jpg",
    monthly: true,
  },
  {
    name: "Soul Sangum",
    price: 25,
    schedule: "Four times a year: March, June, September and December",
    ages: null,
    blurb: "Our gathering for every season.",
    photo: "/photos/diya.jpg",
  },
  {
    name: "Garland Gala",
    price: 100,
    schedule: "Twice a year: June and December",
    ages: null,
    blurb: "Our signature gala.",
    photo: "/photos/marigold.jpg",
  },
];

/** Mix & Mingle dates that have their own Luma registration page, keyed by date. */
const LISTINGS: Record<string, Listing> = {
  "2027-01-08": {
    time: "8:00 – 11:00 PM CT",
    venue: "India Hub, Schaumburg, IL",
    url: "https://luma.com/lvhv7ag7",
    eventId: "evt-JdRsDNyRsWj7Nw0",
  },
};

export type Listing = { time: string; venue: string; url: string; eventId: string };

/**
 * Months where Mix & Mingle is not on the first Friday, keyed "YYYY-MM".
 * January 2027 starts on the 8th because the first Friday is New Year's Day.
 */
const MOVED: Record<string, number> = { "2027-01": 8 };
const FIRST_MONTH = Date.UTC(2027, 0, 1);

function mixerDate(year: number, month: number): Date {
  const key = `${year}-${String(month + 1).padStart(2, "0")}`;
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const firstFriday = 1 + ((5 - firstWeekday + 7) % 7);
  return new Date(Date.UTC(year, month, MOVED[key] ?? firstFriday));
}

/** "2027-01-08" */
export const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** The registration details for a date, if that date has been put on Luma. */
export const listingFor = (date: Date): Listing | null => LISTINGS[isoDay(date)] ?? null;

/** The date of the next Mix & Mingle, as midnight UTC of that calendar day. */
export function nextMixAndMingle(now = new Date()): Date {
  // US time zones trail UTC, so an event day must not roll over early.
  const today = new Date(Math.max(now.getTime() - 12 * 60 * 60 * 1000, FIRST_MONTH));
  today.setUTCHours(0, 0, 0, 0);
  const thisMonth = mixerDate(today.getUTCFullYear(), today.getUTCMonth());
  return thisMonth >= today ? thisMonth : mixerDate(today.getUTCFullYear(), today.getUTCMonth() + 1);
}

export function formatDay(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
  }).format(date);
}

/** "Mix & Mingle $10, Soul Sangum $25 and Garland Gala $100" */
export function priceList(): string {
  const items = SERIES.map((s) => `${s.name} $${s.price}`);
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
