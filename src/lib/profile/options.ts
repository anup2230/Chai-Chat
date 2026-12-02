export const FILLING_AS = ["Me", "A parent, with their permission"] as const;
export const GENDERS = ["Woman", "Man"] as const;
export const RELIGIONS = ["Hindu", "Jain", "Sikh", "Buddhist", "Spiritual", "No religion", "Other"] as const;
export const BLESSINGS = ["None", "॥ श्री गणेशाय नमः ॥", "ॐ", "॥ जय जिनेन्द्र ॥"] as const;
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
export const DIET = ["Vegetarian", "Eggetarian", "Non-vegetarian", "Vegan", "Jain vegetarian"] as const;
export const HABIT = ["Never", "Socially", "Regularly"] as const;

/** Total inches, 4'6" to 7'0". */
export const HEIGHTS_IN = Array.from({ length: 31 }, (_, i) => String(54 + i));
