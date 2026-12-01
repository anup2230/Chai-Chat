import * as o from "./options";

export type FieldType = "text" | "textarea" | "select" | "height" | "date" | "time" | "email" | "tel" | "invocation";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  placeholder?: string;
  hint?: string;
  maxLength?: number;
  wide?: boolean;
  autoComplete?: string;
};

export type StepDef = {
  id: string;
  title: string;
  intro: string;
  fields: readonly FieldDef[];
};

/** Single source of truth for the form, validation, completeness and the printed sheet. */
export const STEPS = [
  {
    id: "basics",
    title: "The basics",
    intro: "Who this biodata introduces.",
    fields: [
      { name: "profileFor", label: "I am creating this for", type: "select", options: o.PROFILE_FOR },
      { name: "fullName", label: "Full name", type: "text", required: true, maxLength: 80 },
      { name: "gender", label: "Gender", type: "select", options: o.GENDERS, required: true },
      { name: "dateOfBirth", label: "Date of birth", type: "date", required: true, hint: "Must be 18 or older." },
      { name: "birthTime", label: "Time of birth", type: "time" },
      { name: "birthPlace", label: "Place of birth", type: "text", placeholder: "Pune, India", maxLength: 80 },
      { name: "heightInches", label: "Height", type: "height", required: true },
      { name: "maritalStatus", label: "Marital status", type: "select", options: o.MARITAL_STATUS, required: true },
      { name: "city", label: "City and state", type: "text", required: true, placeholder: "Dallas, TX", maxLength: 80 },
      { name: "country", label: "Country", type: "text", required: true, placeholder: "United States", maxLength: 60 },
      { name: "residency", label: "Residency status", type: "select", options: o.RESIDENCY },
    ],
  },
  {
    id: "faith",
    title: "Faith and roots",
    intro: "Share as much or as little as matters to you. Blank fields are left off.",
    fields: [
      { name: "religion", label: "Religion", type: "select", options: o.RELIGIONS, required: true },
      { name: "motherTongue", label: "Mother tongue", type: "text", required: true, placeholder: "Marathi", maxLength: 40 },
      { name: "languages", label: "Other languages", type: "text", placeholder: "Hindi, English", maxLength: 120 },
      { name: "community", label: "Community", type: "text", hint: "Optional.", maxLength: 80 },
      { name: "gotra", label: "Gotra", type: "text", maxLength: 60 },
      { name: "rashi", label: "Rashi", type: "select", options: o.RASHI },
      { name: "nakshatra", label: "Nakshatra", type: "select", options: o.NAKSHATRA },
      { name: "manglik", label: "Manglik", type: "select", options: o.MANGLIK },
      { name: "invocation", label: "Opening blessing on your biodata", type: "invocation", wide: true },
    ],
  },
  {
    id: "work",
    title: "Education and work",
    intro: "What you studied and what you do now.",
    fields: [
      { name: "education", label: "Highest qualification", type: "text", required: true, placeholder: "MS in Computer Science", maxLength: 120 },
      { name: "college", label: "College or university", type: "text", maxLength: 120 },
      { name: "occupation", label: "Occupation", type: "text", required: true, placeholder: "Product designer", maxLength: 100 },
      { name: "employer", label: "Employer", type: "text", maxLength: 100 },
      { name: "workCity", label: "Work location", type: "text", maxLength: 80 },
      { name: "income", label: "Annual income", type: "text", hint: "Optional.", maxLength: 40 },
    ],
  },
  {
    id: "family",
    title: "Family",
    intro: "Families often read this part first.",
    fields: [
      { name: "fatherName", label: "Father's name", type: "text", maxLength: 80 },
      { name: "fatherOccupation", label: "Father's occupation", type: "text", maxLength: 100 },
      { name: "motherName", label: "Mother's name", type: "text", maxLength: 80 },
      { name: "motherOccupation", label: "Mother's occupation", type: "text", maxLength: 100 },
      { name: "siblings", label: "Siblings", type: "text", placeholder: "One younger brother, studying medicine", maxLength: 200, wide: true },
      { name: "familyType", label: "Family type", type: "select", options: o.FAMILY_TYPE },
      { name: "familyValues", label: "Family values", type: "select", options: o.FAMILY_VALUES },
      { name: "nativePlace", label: "Native place", type: "text", placeholder: "Nashik, Maharashtra", maxLength: 80 },
      { name: "aboutFamily", label: "About the family", type: "textarea", maxLength: 400, wide: true },
    ],
  },
  {
    id: "you",
    title: "In your words",
    intro: "The part that makes a biodata sound like a person.",
    fields: [
      { name: "about", label: "About me", type: "textarea", required: true, maxLength: 700, wide: true, placeholder: "What fills your week, what you care about, what your friends would say about you." },
      { name: "partnerPreferences", label: "What I am looking for", type: "textarea", required: true, maxLength: 500, wide: true },
      { name: "diet", label: "Diet", type: "select", options: o.DIET, required: true },
      { name: "drinking", label: "Drinking", type: "select", options: o.HABIT },
      { name: "smoking", label: "Smoking", type: "select", options: o.HABIT },
      { name: "hobbies", label: "Interests", type: "text", placeholder: "Trekking, Carnatic music, cooking", maxLength: 200, wide: true },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    intro: "Printed on your own copy. Left off shared links unless you turn it on.",
    fields: [
      { name: "contactName", label: "Contact person", type: "text", maxLength: 80, autoComplete: "name" },
      { name: "contactRelation", label: "Relation", type: "text", placeholder: "Self, father, mother", maxLength: 40 },
      { name: "contactPhone", label: "Phone", type: "tel", maxLength: 30, autoComplete: "tel" },
      { name: "contactEmail", label: "Email", type: "email", maxLength: 120, autoComplete: "email" },
    ],
  },
] as const satisfies readonly StepDef[];

export type FieldName = (typeof STEPS)[number]["fields"][number]["name"];

export const ALL_FIELDS: readonly (FieldDef & { name: FieldName })[] = STEPS.flatMap(
  (step) => step.fields as readonly (FieldDef & { name: FieldName })[],
);

export const CONTACT_FIELDS: readonly FieldName[] = ["contactName", "contactRelation", "contactPhone", "contactEmail"];
