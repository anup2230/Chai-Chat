import { ageOn, type BiodataData } from "./schema";

export function formatHeight(inches: string | undefined): string | undefined {
  if (!inches) return undefined;
  const total = Number(inches);
  return `${Math.floor(total / 12)}′ ${total % 12}″ (${Math.round(total * 2.54)} cm)`;
}

export function formatDate(iso: string | undefined): string | undefined {
  if (!iso || ageOn(iso) === null) return undefined;
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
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

/** The factual sections of the printed sheet. Empty rows and sections are dropped. */
export function buildSections(d: BiodataData, today = new Date()): Section[] {
  const age = d.dateOfBirth ? ageOn(d.dateOfBirth, today) : null;
  const sections: Section[] = [
    {
      title: "Personal details",
      rows: rows([
        ["Date of birth", formatDate(d.dateOfBirth)],
        ["Age", age === null ? undefined : `${age} years`],
        ["Time of birth", formatTime(d.birthTime)],
        ["Place of birth", d.birthPlace],
        ["Height", formatHeight(d.heightInches)],
        ["Marital status", d.maritalStatus],
        ["Lives in", [d.city, d.country].filter(Boolean).join(", ") || undefined],
        ["Residency", d.residency],
        ["Diet", d.diet],
        ["Drinking", d.drinking],
        ["Smoking", d.smoking],
      ]),
    },
    {
      title: "Faith and horoscope",
      rows: rows([
        ["Religion", d.religion],
        ["Community", d.community],
        ["Gotra", d.gotra],
        ["Rashi", d.rashi],
        ["Nakshatra", d.nakshatra],
        ["Manglik", d.manglik],
        ["Mother tongue", d.motherTongue],
        ["Also speaks", d.languages],
      ]),
    },
    {
      title: "Education and work",
      rows: rows([
        ["Qualification", d.education],
        ["Studied at", d.college],
        ["Occupation", d.occupation],
        ["Employer", d.employer],
        ["Work location", d.workCity],
        ["Annual income", d.income],
      ]),
    },
    {
      title: "Family",
      rows: rows([
        ["Father", [d.fatherName, d.fatherOccupation].filter(Boolean).join(", ") || undefined],
        ["Mother", [d.motherName, d.motherOccupation].filter(Boolean).join(", ") || undefined],
        ["Siblings", d.siblings],
        ["Family type", d.familyType],
        ["Family values", d.familyValues],
        ["Native place", d.nativePlace],
      ]),
    },
  ];
  return sections.filter((s) => s.rows.length > 0);
}

export function buildContact(d: BiodataData): Row[] {
  return rows([
    ["Contact", [d.contactName, d.contactRelation && `(${d.contactRelation})`].filter(Boolean).join(" ") || undefined],
    ["Phone", d.contactPhone],
    ["Email", d.contactEmail],
  ]);
}
