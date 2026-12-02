import { z } from "zod";
import { ALL_FIELDS, type FieldDef, type FieldName } from "./fields";
import { HEIGHTS_IN } from "./options";

/** Every answer is a trimmed string; checkboxes are "yes" when ticked. Blanks are omitted. */
export type Profile = Partial<Record<FieldName, string>>;
export type Errors = Partial<Record<FieldName, string>>;

export const MIN_AGE = 18;
export const MAX_AGE = 90;

export function ageOn(dateOfBirth: string, today = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth);
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (parsed.getUTCMonth() !== m - 1 || parsed.getUTCDate() !== d) return null;
  const beforeBirthday =
    today.getUTCMonth() < m - 1 || (today.getUTCMonth() === m - 1 && today.getUTCDate() < d);
  return today.getUTCFullYear() - y - (beforeBirthday ? 1 : 0);
}

function fieldSchema(field: FieldDef): z.ZodType<string> {
  const text = z.string().trim();
  const max = field.maxLength ?? 120;
  switch (field.type) {
    case "select":
    case "choice":
      return text.refine((v) => field.options!.includes(v), "Pick one of the options.");
    case "height":
      return text.refine((v) => HEIGHTS_IN.includes(v), "Pick a height.");
    case "checkbox":
      return text.refine((v) => v === "yes", "Tick the box to continue.");
    case "date":
      return text.refine((v) => {
        const age = ageOn(v);
        return age !== null && age >= MIN_AGE && age <= MAX_AGE;
      }, `Enter a real date of birth. You need to be ${MIN_AGE} or older.`);
    case "time":
      return text.regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time such as 06:45.");
    case "email":
      return text.max(max).pipe(z.email("Enter a valid email address."));
    case "tel":
      return text.max(max).regex(/^\+?[\d\s().-]{7,}$/, "Enter a valid phone number.");
    default:
      return text.max(max, `Keep this under ${max} characters.`);
  }
}

function requiredMessage(field: FieldDef): string {
  if (field.type === "checkbox") return "Tick the box to continue.";
  return field.type === "select" || field.type === "choice" || field.type === "height"
    ? "Pick one."
    : "This one's needed.";
}

/** Validates the given fields (all of them by default). Unknown keys are dropped. */
export function validateProfile(
  input: unknown,
  fields: readonly (FieldDef & { name: FieldName })[] = ALL_FIELDS,
): { data: Profile; errors: Errors } {
  const source = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const data: Profile = {};
  const errors: Errors = {};

  for (const field of fields) {
    const raw = source[field.name];
    if (typeof raw !== "string" || raw.trim() === "") {
      if (field.required) errors[field.name] = requiredMessage(field);
      continue;
    }
    const result = fieldSchema(field).safeParse(raw.replace(/\r\n/g, "\n"));
    if (result.success) data[field.name] = result.data;
    else errors[field.name] = result.error.issues[0].message;
  }
  return { data, errors };
}
