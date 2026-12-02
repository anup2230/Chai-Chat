import { ageOn, type Profile } from "./schema";

export function formatHeight(inches: string | undefined): string | undefined {
  if (!inches) return undefined;
  const total = Number(inches);
  return `${Math.floor(total / 12)}′ ${total % 12}″ (${Math.round(total * 2.54)} cm)`;
}

export function formatDate(iso: string | undefined): string | undefined {
  if (!iso || ageOn(iso) === null) return undefined;
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${iso}T00:00:00Z`));
}

export function formatTime(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const [h, m] = value.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export type Row = [label: string, value: string];
export type Section = { title: string; rows: Row[] };

function rows(entries: [string, string | undefined][]): Row[] {
  return entries.filter((e): e is Row => Boolean(e[1]));
}

const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(", ") || undefined;

/** The factual part of a biodata, copied from the answers. AI never writes these. */
export function factSections(p: Profile, today = new Date()): Section[] {
  const age = p.dateOfBirth ? ageOn(p.dateOfBirth, today) : null;
  const sections: Section[] = [
    {
      title: "Personal details",
      rows: rows([
        ["Date of birth", formatDate(p.dateOfBirth)],
        ["Age", age === null ? undefined : `${age} years`],
        ["Time of birth", formatTime(p.birthTime)],
        ["Place of birth", p.birthPlace],
        ["Height", formatHeight(p.heightInches)],
        ["Lives in", join(p.city, p.region)],
        ["Diet", p.diet],
        ["Drinking", p.drinking],
        ["Smoking", p.smoking],
        ["Interests", p.interests],
      ]),
    },
    {
      title: "Faith and roots",
      rows: rows([
        ["Religion", p.religion],
        ["Community", p.community],
        ["Gotra", p.gotra],
        ["Rashi", p.rashi],
        ["Nakshatra", p.nakshatra],
        ["Manglik", p.manglik],
        ["Mother tongue", p.motherTongue],
      ]),
    },
    {
      title: "Education and work",
      rows: rows([
        ["Qualification", p.education],
        ["Studied at", p.college],
        ["Occupation", p.occupation],
        ["Works at", p.employer],
      ]),
    },
    {
      title: "Family",
      rows: rows([
        ["Father", join(p.fatherName, p.fatherOccupation)],
        ["Mother", join(p.motherName, p.motherOccupation)],
        ["Siblings", p.siblings],
        ["Native place", p.nativePlace],
        ["About the family", p.familyNote],
      ]),
    },
  ];
  if (p.showContact === "yes") {
    sections.push({
      title: "Contact",
      rows: rows([["Email", p.email], ["Phone", p.phone]]),
    });
  }
  return sections.filter((s) => s.rows.length > 0);
}
