import { z } from "zod";
import { ALL_FIELDS, CONTACT_FIELDS, type FieldDef, type FieldName } from "./fields";
import { HEIGHTS_IN, INVOCATIONS } from "./options";

/** Every answer is stored as a trimmed string. Blank answers are omitted. */
export type BiodataData = Partial<Record<FieldName, string>>;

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
  switch (field.type) {
    case "select":
      return text.refine((v) => field.options!.includes(v), "Choose one of the listed options.");
    case "height":
      return text.refine((v) => HEIGHTS_IN.map(String).includes(v), "Choose a height.");
    case "invocation":
      return text.refine((v) => Object.hasOwn(INVOCATIONS, v), "Choose one of the listed options.");
    case "date":
      return text.refine((v) => {
        const age = ageOn(v);
        return age !== null && age >= MIN_AGE && age <= MAX_AGE;
      }, `Enter a valid date of birth. Age must be ${MIN_AGE} or older.`);
    case "time":
      return text.regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time such as 06:45.");
    case "email":
      return text.max(field.maxLength ?? 120).pipe(z.email("Enter a valid email address."));
    case "tel":
      return text.max(field.maxLength ?? 30).regex(/^\+?[\d\s().-]{7,}$/, "Enter a valid phone number.");
    default:
      return text.max(field.maxLength ?? 200, `Keep this under ${field.maxLength ?? 200} characters.`);
  }
}

export type ParseResult = {
  data: BiodataData;
  errors: Partial<Record<FieldName, string>>;
};

/**
 * Validates a draft. Unknown keys are dropped, blanks are omitted, and each invalid
 * answer is reported without discarding the valid ones.
 */
export function parseBiodata(input: unknown): ParseResult {
  const source = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const data: BiodataData = {};
  const errors: ParseResult["errors"] = {};

  for (const field of ALL_FIELDS) {
    const raw = source[field.name];
    if (typeof raw !== "string" || raw.trim() === "") continue;
    const result = fieldSchema(field).safeParse(raw.replace(/\r\n/g, "\n"));
    if (result.success) data[field.name] = result.data;
    else errors[field.name] = result.error.issues[0].message;
  }
  return { data, errors };
}

export function completeness(data: BiodataData) {
  const required = ALL_FIELDS.filter((f) => f.required);
  const missing = required.filter((f) => !data[f.name]);
  return {
    percent: Math.round(((required.length - missing.length) / required.length) * 100),
    missing: missing.map((f) => f.label),
    isComplete: missing.length === 0,
  };
}

export function withoutContact(data: BiodataData): BiodataData {
  const copy = { ...data };
  for (const name of CONTACT_FIELDS) delete copy[name];
  return copy;
}
