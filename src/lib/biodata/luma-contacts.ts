import "server-only";
import { ageOn, type Profile } from "@/lib/profile/schema";

const API = "https://public-api.luma.com/v1/calendars";

async function luma(path: string, body?: object): Promise<Response> {
  const response = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      "x-luma-api-key": process.env.LUMA_API_KEY!,
      accept: "application/json",
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Luma ${path} responded ${response.status}`);
  return response;
}

export function ageBand(age: number): string {
  if (age < 25) return "18-24";
  if (age < 30) return "25-29";
  if (age < 35) return "30-34";
  if (age < 40) return "35-39";
  if (age < 50) return "40-49";
  return "50+";
}

/** The tags a host filters by when choosing whom to invite. */
export function inviteTags(p: Profile): string[] {
  const age = p.dateOfBirth ? ageOn(p.dateOfBirth) : null;
  // "dallas", "Dallas " and "Dallas, TX" all become one tag.
  const city = (p.city ?? "")
    .split(",")[0]
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());
  return [
    "ChaiChat",
    p.gender,
    age === null ? null : `Age ${ageBand(age)}`,
    city ? `City: ${city}` : null,
  ].filter((tag): tag is string => Boolean(tag));
}

/** Luma does not document what import does with an unknown tag name, so create it first. */
async function ensureTags(names: string[]): Promise<void> {
  const listed = (await (await luma("/contact-tags/list")).json()) as { entries: { name: string }[] };
  const existing = new Set(listed.entries.map((t) => t.name.toLowerCase()));
  for (const name of names) {
    if (existing.has(name.toLowerCase())) continue;
    try {
      await luma("/contact-tags/create", { name });
    } catch (error) {
      // Another request may have just created it; the import below still applies it by name.
      console.warn(error instanceof Error ? error.message : error);
    }
  }
}

/** Adds the attendee to the calendar's contacts so the host can invite them. */
export async function addToInviteList(profile: Profile): Promise<void> {
  const tags = inviteTags(profile);
  await ensureTags(tags);
  await luma("/contacts/import", {
    contacts: [{ email: profile.email, name: `${profile.firstName} ${profile.lastName}` }],
    tags,
  });
}
