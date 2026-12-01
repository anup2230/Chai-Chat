export const PROFILE_FOR = ["Myself", "My son", "My daughter", "My brother", "My sister", "A relative or friend"] as const;
export const GENDERS = ["Woman", "Man"] as const;
export const MARITAL_STATUS = ["Never married", "Divorced", "Widowed", "Annulled"] as const;
export const RELIGIONS = ["Hindu", "Jain", "Sikh", "Buddhist", "Muslim", "Christian", "Parsi", "Spiritual", "No religion", "Other"] as const;
export const MANGLIK = ["No", "Yes", "Partial (anshik)", "Not sure"] as const;
export const RASHI = [
  "Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)", "Karka (Cancer)",
  "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)",
  "Dhanu (Sagittarius)", "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)",
] as const;
export const NAKSHATRA = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya",
  "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati",
  "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
  "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
] as const;
export const RESIDENCY = [
  "Citizen of country of residence", "Permanent resident / Green card", "H-1B", "L-1",
  "Student visa (F-1 / J-1)", "OPT", "Dependent visa", "Work permit", "Other",
] as const;
export const FAMILY_TYPE = ["Nuclear", "Joint", "Extended"] as const;
export const FAMILY_VALUES = ["Traditional", "Moderate", "Liberal"] as const;
export const DIET = ["Vegetarian", "Eggetarian", "Non-vegetarian", "Vegan", "Jain vegetarian"] as const;
export const HABIT = ["Never", "Occasionally", "Regularly"] as const;

/** Total inches, 4'6" to 7'0". */
export const HEIGHTS_IN = Array.from({ length: 31 }, (_, i) => 54 + i);

export const INVOCATIONS = {
  none: { label: "None", text: "" },
  ganesh: { label: "Ganesh vandana", text: "॥ श्री गणेशाय नमः ॥" },
  om: { label: "Om", text: "ॐ" },
  jain: { label: "Jai Jinendra", text: "॥ जय जिनेन्द्र ॥" },
} as const;
export type InvocationKey = keyof typeof INVOCATIONS;

export const TEMPLATES = {
  heritage: { label: "Heritage", note: "Framed and ceremonial" },
  modern: { label: "Modern", note: "Photo-led, two columns" },
  minimal: { label: "Minimal", note: "Quiet and compact" },
} as const;
export type TemplateKey = keyof typeof TEMPLATES;

export const ACCENTS = {
  maroon: { label: "Sindoor maroon", color: "#7a1f3d", tint: "#f8ecee" },
  peacock: { label: "Peacock teal", color: "#0f5e63", tint: "#e8f2f1" },
  marigold: { label: "Marigold", color: "#9a5a06", tint: "#fbf1df" },
  indigo: { label: "Indigo", color: "#33357a", tint: "#ecedf8" },
} as const;
export type AccentKey = keyof typeof ACCENTS;
