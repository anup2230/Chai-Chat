import type { FieldDef } from "@/lib/profile/fields";
import { formatHeight } from "@/lib/profile/format";
import { HEIGHTS_IN } from "@/lib/profile/options";

export function Field({
  field,
  value,
  error,
  maxDate,
  onChange,
}: {
  field: FieldDef;
  value: string;
  error?: string;
  maxDate: string;
  onChange: (value: string) => void;
}) {
  const id = `field-${field.name}`;
  const describedBy = [error && `${id}-error`, field.hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const wide = field.wide ? "sm:col-span-2" : "";
  const notes = (
    <>
      {field.hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{field.hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-bold text-rani">{error}</p>}
    </>
  );

  if (field.type === "choice") {
    return (
      <fieldset className={wide} aria-describedby={describedBy}>
        <legend className="field-label">{field.label}</legend>
        <div className="flex flex-wrap gap-3">
          {field.options!.map((option, i) => (
            <label
              key={option}
              className="cursor-pointer rounded-full border-2 border-line px-5 py-2.5 font-bold has-checked:border-rani has-checked:bg-rani has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-peacock"
            >
              <input
                // The first option carries the field id so errors can move focus here.
                id={i === 0 ? id : undefined}
                type="radio"
                name={field.name}
                className="sr-only"
                checked={value === option}
                onChange={() => onChange(option)}
              />
              {option}
            </label>
          ))}
        </div>
        {notes}
      </fieldset>
    );
  }

  if (field.type === "checkbox") {
    return (
      <div className={wide}>
        <label className="flex cursor-pointer gap-3">
          <input
            id={id}
            type="checkbox"
            className="mt-1 size-5 shrink-0 accent-rani"
            checked={value === "yes"}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.checked ? "yes" : "")}
          />
          <span className="font-medium">{field.label}</span>
        </label>
        <div className="pl-8">{notes}</div>
      </div>
    );
  }

  const common = {
    id,
    name: field.name,
    value,
    className: "input",
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy,
    "aria-required": field.required,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
  };
  const options =
    field.type === "height"
      ? HEIGHTS_IN.map((inches) => [inches, formatHeight(inches)!])
      : field.options?.map((option) => [option, option]);

  return (
    <div className={wide}>
      <label htmlFor={id} className="field-label">
        {field.label}
        {!field.required && <span className="font-medium text-muted"> (optional)</span>}
      </label>
      {options ? (
        <select {...common}>
          <option value="">Select</option>
          {options.map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea {...common} rows={3} maxLength={field.maxLength} placeholder={field.placeholder} />
      ) : (
        <input
          {...common}
          type={field.type}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          autoComplete={field.autoComplete ?? "off"}
          max={field.type === "date" ? maxDate : undefined}
        />
      )}
      {notes}
    </div>
  );
}
