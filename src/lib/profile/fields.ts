import * as o from "./options";

export type FieldType = "text" | "textarea" | "select" | "choice" | "height" | "date" | "time" | "email" | "tel" | "checkbox";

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

export type StepDef = { id: string; title: string; intro: string; fields: readonly FieldDef[] };

/** Single source of truth for the form, validation and the biodata document. */
export const STEPS = [
  {
    id: "you",
    title: "The basics",
    intro: "Let's start with who this biodata introduces.",
    fields: [
      { name: "fillingAs", label: "Who's filling this out?", type: "choice", options: o.FILLING_AS, required: true, wide: true },
      { name: "firstName", label: "First name", type: "text", required: true, maxLength: 40, autoComplete: "given-name" },
      { name: "lastName", label: "Last name", type: "text", required: true, maxLength: 40, autoComplete: "family-name" },
      { name: "gender", label: "I am a", type: "choice", options: o.GENDERS, required: true, wide: true },
      { name: "dateOfBirth", label: "Date of birth", type: "date", required: true, hint: "18 and over only." },
      { name: "heightInches", label: "Height", type: "height", required: true },
      { name: "city", label: "City", type: "text", required: true, maxLength: 60, placeholder: "Dallas", autoComplete: "address-level2" },
      { name: "region", label: "State or country", type: "text", required: true, maxLength: 60, placeholder: "Texas", autoComplete: "address-level1" },
    ],
  },
  {
    id: "roots",
    title: "Your roots",
    intro: "Only religion and mother tongue are required. Anything blank is left off.",
    fields: [
      { name: "religion", label: "Religion", type: "select", options: o.RELIGIONS, required: true },
      { name: "motherTongue", label: "Mother tongue", type: "text", required: true, maxLength: 40, placeholder: "Gujarati" },
      { name: "community", label: "Community", type: "text", maxLength: 60 },
      { name: "gotra", label: "Gotra", type: "text", maxLength: 40 },
      { name: "rashi", label: "Rashi", type: "select", options: o.RASHI },
      { name: "nakshatra", label: "Nakshatra", type: "select", options: o.NAKSHATRA },
      { name: "manglik", label: "Manglik", type: "select", options: o.MANGLIK },
      { name: "birthTime", label: "Time of birth", type: "time" },
      { name: "birthPlace", label: "Place of birth", type: "text", maxLength: 60 },
      { name: "blessing", label: "Opening blessing", type: "select", options: o.BLESSINGS },
    ],
  },
  {
    id: "life",
    title: "Work and life",
    intro: "What fills your weekdays.",
    fields: [
      { name: "education", label: "Highest qualification", type: "text", required: true, maxLength: 100, placeholder: "MS in Computer Science" },
      { name: "college", label: "College or university", type: "text", maxLength: 100 },
      { name: "occupation", label: "What you do", type: "text", required: true, maxLength: 80, placeholder: "Product designer" },
      { name: "employer", label: "Where you work", type: "text", maxLength: 80 },
      { name: "diet", label: "Diet", type: "select", options: o.DIET, required: true },
      { name: "drinking", label: "Drinking", type: "select", options: o.HABIT },
      { name: "smoking", label: "Smoking", type: "select", options: o.HABIT },
      { name: "interests", label: "Interests", type: "text", maxLength: 160, placeholder: "Garba, hiking, trying new restaurants", wide: true },
    ],
  },
  {
    id: "family",
    title: "Family",
    intro: "The part the aunties read first. All optional.",
    fields: [
      { name: "fatherName", label: "Father's name", type: "text", maxLength: 60 },
      { name: "fatherOccupation", label: "Father's occupation", type: "text", maxLength: 80 },
      { name: "motherName", label: "Mother's name", type: "text", maxLength: 60 },
      { name: "motherOccupation", label: "Mother's occupation", type: "text", maxLength: 80 },
      { name: "siblings", label: "Siblings", type: "text", maxLength: 160, placeholder: "One younger sister, in college", wide: true },
      { name: "nativePlace", label: "Family's native place", type: "text", maxLength: 60, placeholder: "Surat, Gujarat" },
      { name: "familyNote", label: "Anything about your family?", type: "textarea", maxLength: 300, wide: true },
    ],
  },
  {
    id: "personality",
    title: "Your vibe",
    intro: "Answer like you'd text a friend. We'll turn it into your biodata.",
    fields: [
      { name: "sunday", label: "My ideal Sunday…", type: "textarea", required: true, maxLength: 300, wide: true, placeholder: "Late breakfast, a long walk, dinner at my parents'." },
      { name: "describe", label: "My family would describe me as…", type: "textarea", required: true, maxLength: 300, wide: true },
      { name: "lookingFor", label: "I'm looking for someone who…", type: "textarea", required: true, maxLength: 300, wide: true },
    ],
  },
  {
    id: "send",
    title: "Where to send it",
    intro: "Your biodata link and event invites go here.",
    fields: [
      { name: "email", label: "Email of the person attending events", type: "email", required: true, maxLength: 120, autoComplete: "email", hint: "A Gmail address also lets you edit the Google Doc.", wide: true },
      { name: "parentEmail", label: "Parent's email", type: "email", maxLength: 120, hint: "Optional. We'll send them the biodata too." },
      { name: "phone", label: "Phone", type: "tel", maxLength: 30, autoComplete: "tel", hint: "Optional." },
      { name: "showContact", label: "Print my email and phone on the biodata", type: "checkbox", wide: true, hint: "Anyone who has the link can read what's on it." },
      { name: "consentAge", label: "The person in this biodata is 18 or older, single, and wants it created.", type: "checkbox", required: true, wide: true },
      { name: "consentData", label: "I agree to the Privacy Policy and Terms, including using AI to write the biodata, storing it in Google Docs, and adding the email to our Luma invite list.", type: "checkbox", required: true, wide: true },
    ],
  },
] as const satisfies readonly StepDef[];

export type FieldName = (typeof STEPS)[number]["fields"][number]["name"];

export const ALL_FIELDS: readonly (FieldDef & { name: FieldName })[] = STEPS.flatMap(
  (step) => step.fields as readonly (FieldDef & { name: FieldName })[],
);
