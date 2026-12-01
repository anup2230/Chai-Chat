"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveBiodata } from "@/lib/biodata/actions";
import { STEPS, type FieldDef, type FieldName } from "@/lib/biodata/fields";
import { formatHeight } from "@/lib/biodata/format";
import { HEIGHTS_IN, INVOCATIONS, type AccentKey, type TemplateKey } from "@/lib/biodata/options";
import { completeness, type BiodataData, type ParseResult } from "@/lib/biodata/schema";
import { PhotoField } from "./photo-field";
import { BiodataSheet } from "./sheet";

type Errors = ParseResult["errors"];

function Field({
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

  if (field.type === "invocation") {
    return (
      <fieldset className="sm:col-span-2">
        <legend className="field-label">{field.label}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(INVOCATIONS).map(([key, option]) => (
            <label
              key={key}
              className="cursor-pointer rounded-xl border border-line bg-white px-4 py-2.5 text-sm has-checked:border-maroon has-checked:bg-maroon/5 has-focus-visible:outline-2 has-focus-visible:outline-sindoor"
            >
              <input
                type="radio"
                name={field.name}
                value={key}
                checked={(value || "none") === key}
                onChange={() => onChange(key)}
                className="sr-only"
              />
              <span className="block font-medium">{option.label}</span>
              {option.text && <span className="font-deva text-muted" lang="sa">{option.text}</span>}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  const options =
    field.type === "height"
      ? HEIGHTS_IN.map((inches) => [String(inches), formatHeight(String(inches))!])
      : field.options?.map((option) => [option, option]);

  return (
    <div className={field.wide ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="field-label">
        {field.label}
        {field.required && <span className="text-sindoor" aria-hidden="true"> *</span>}
      </label>
      {options ? (
        <select {...common}>
          <option value="">Select</option>
          {options.map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea {...common} rows={4} maxLength={field.maxLength} placeholder={field.placeholder} />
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
      {field.type === "textarea" && field.maxLength && (
        <p className="mt-1 text-right text-xs text-muted">{value.length} / {field.maxLength}</p>
      )}
      {field.hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{field.hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-sindoor">{error}</p>}
    </div>
  );
}

export function Builder({
  initial,
  initialStep,
  template,
  accent,
  photoVersion: initialPhoto,
  maxDate,
}: {
  initial: BiodataData;
  initialStep: number;
  template: TemplateKey;
  accent: AccentKey;
  photoVersion: number | null;
  maxDate: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<BiodataData>(initial);
  const [step, setStep] = useState(initialStep);
  const [errors, setErrors] = useState<Errors>({});
  const [photoVersion, setPhotoVersion] = useState(initialPhoto);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const current = STEPS[step];
  const progress = completeness(values);
  const isLast = step === STEPS.length - 1;

  // Covers both leaving the site and following an in-app link with unsaved answers.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    const confirmLink = (event: MouseEvent) => {
      if (!(event.target as Element).closest("a[href]")) return;
      if (!window.confirm("Leave without saving your latest answers?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", confirmLink, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", confirmLink, true);
    };
  }, [dirty]);

  function change(name: FieldName, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
    setDirty(true);
    setMessage("");
  }

  /** Saves everything, then moves on unless the current step still has a problem. */
  function saveAndGo(target: number | "preview" | "exit") {
    startTransition(async () => {
      let result: { errors: Errors };
      try {
        result = await saveBiodata(values);
      } catch {
        setMessage("Not saved. Check your connection and try again.");
        return;
      }
      setErrors(result.errors);
      const blocking = current.fields.find((f) => result.errors[f.name]);
      if (blocking) {
        setMessage("Please fix the highlighted answers.");
        document.getElementById(`field-${blocking.name}`)?.focus();
        return;
      }
      setDirty(Object.keys(result.errors).length > 0);
      setMessage("Saved");
      if (target === "preview") router.push("/biodata");
      else if (target === "exit") router.push("/dashboard");
      else if (target !== step) {
        setStep(target);
        window.history.replaceState(null, "", `?step=${STEPS[target].id}`);
        heading.current?.focus();
      }
    });
  }

  return (
    <div className="shell grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div>
        <div className="mb-6">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">Essentials complete</span>
            <span className="text-muted">{progress.percent}%</span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand"
            role="progressbar"
            aria-label="Essentials complete"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-marigold transition-all" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>

        <nav aria-label="Biodata steps" className="mb-5 flex flex-wrap gap-2">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              disabled={pending}
              aria-current={i === step ? "step" : undefined}
              onClick={() => saveAndGo(i)}
              className="cursor-pointer rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm font-medium text-muted aria-[current=step]:border-maroon aria-[current=step]:bg-maroon aria-[current=step]:text-paper"
            >
              {i + 1}. {s.title}
            </button>
          ))}
        </nav>

        <form
          className="card"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            saveAndGo(isLast ? "preview" : step + 1);
          }}
        >
          <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold outline-none">{current.title}</h1>
          <p className="mt-1.5 mb-6 text-muted">{current.intro}</p>

          {step === 0 && <PhotoField version={photoVersion} onChange={setPhotoVersion} />}

          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            {(current.fields as readonly (FieldDef & { name: FieldName })[]).map((field) => (
              <Field
                key={field.name}
                field={field}
                value={values[field.name] ?? ""}
                error={errors[field.name]}
                maxDate={maxDate}
                onChange={(value) => change(field.name, value)}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {step > 0 ? (
              <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => saveAndGo(step - 1)}>
                Back
              </button>
            ) : (
              <button type="button" className="btn btn-quiet px-0" disabled={pending} onClick={() => saveAndGo("exit")}>
                Save and exit
              </button>
            )}
            <p role="status" className="text-sm text-muted">{pending ? "Saving…" : message}</p>
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {isLast ? "Save and preview" : "Save and continue"}
            </button>
          </div>
        </form>
      </div>

      <aside aria-label="Live preview" className="hidden lg:block">
        <div className="sticky top-6">
          <p className="eyebrow mb-3">Live preview</p>
          <div className="max-h-[calc(100dvh-8rem)] overflow-auto rounded-2xl border border-line">
            <div className="[&_.sheet]:text-[11px] [&_.sheet]:shadow-none">
              <BiodataSheet
                data={values}
                template={template}
                accent={accent}
                photoSrc={photoVersion ? `/api/photo?v=${photoVersion}` : null}
              />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
