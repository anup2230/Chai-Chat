"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CreateResult } from "@/lib/biodata/create";
import { ALL_FIELDS, STEPS, type FieldDef, type FieldName } from "@/lib/profile/fields";
import { MIN_AGE, validateProfile, type Errors, type Profile } from "@/lib/profile/schema";
import { Field } from "./field";
import { PhotoInput } from "./photo-input";
import { Success } from "./success";
import { Turnstile } from "./turnstile";

const DRAFT = "chaichat-draft";
/** The photo is kept apart from the answers, so a full store never costs the member their text. */
const DRAFT_PHOTO = "chaichat-draft-photo";
type StepFields = readonly (FieldDef & { name: FieldName })[];

function readDraft(): { values: Profile; step: number } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
    if (saved?.values && STEPS[saved.step]) return saved;
  } catch {
    // Storage can be blocked or hold something unexpected; start fresh.
  }
  return { values: {}, step: 0 };
}

function readDraftPhoto(): Blob | null {
  try {
    const saved = sessionStorage.getItem(DRAFT_PHOTO);
    if (!saved) return null;
    const bytes = Uint8Array.from(atob(saved), (c) => c.charCodeAt(0));
    return new Blob([bytes], { type: "image/jpeg" });
  } catch {
    return null;
  }
}

async function saveDraftPhoto(photo: Blob | null) {
  try {
    if (!photo) return sessionStorage.removeItem(DRAFT_PHOTO);
    const bytes = new Uint8Array(await photo.arrayBuffer());
    sessionStorage.setItem(DRAFT_PHOTO, btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")));
  } catch {
    // The photo is still in memory for this visit.
  }
}

function latestBirthDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - MIN_AGE);
  return date.toISOString().slice(0, 10);
}

/** Rendered only in the browser, so the saved draft can seed the first render. */
export default function BiodataForm({ turnstileSiteKey }: { turnstileSiteKey: string | null }) {
  const [draft] = useState(readDraft);
  const [values, setValues] = useState<Profile>(draft.values);
  const [step, setStep] = useState(draft.step);
  const [errors, setErrors] = useState<Errors>({});
  const [photo, setPhoto] = useState<Blob | null>(readDraftPhoto);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [result, setResult] = useState<CreateResult | null>(null);
  const [focus, setFocus] = useState<{ target: string; at: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const current = STEPS[step];
  const fields = current.fields as StepFields;
  const isLast = step === STEPS.length - 1;

  useEffect(() => {
    try {
      if (result) sessionStorage.removeItem(DRAFT);
      else sessionStorage.setItem(DRAFT, JSON.stringify({ values, step }));
    } catch {
      // The form works without a saved draft.
    }
  }, [values, step, result]);

  useEffect(() => {
    void saveDraftPhoto(result ? null : photo);
  }, [photo, result]);

  // Runs after the new step or error messages are on screen.
  useEffect(() => {
    if (!focus) return;
    if (focus.target === "heading") heading.current?.focus();
    else document.getElementById(`field-${focus.target}`)?.focus();
  }, [focus]);

  const moveTo = (target: string) => setFocus({ target, at: Date.now() });

  function goTo(index: number) {
    setStep(index);
    setFailure("");
    moveTo("heading");
  }

  /** Jumps to the earliest step that has one of these errors and focuses the field. */
  function showErrors(found: Errors) {
    setErrors(found);
    const first = ALL_FIELDS.find((f) => found[f.name]);
    if (!first) return;
    setStep(STEPS.findIndex((s) => s.fields.some((f) => f.name === first.name)));
    moveTo(first.name);
  }

  async function submit() {
    const checked = validateProfile(values);
    if (Object.keys(checked.errors).length > 0) return showErrors(checked.errors);
    if (turnstileSiteKey && !token) return setFailure("Please complete the “I'm human” check.");

    setSending(true);
    setFailure("");
    const form = new FormData();
    form.set("answers", JSON.stringify(checked.data));
    form.set("website", (document.getElementById("website") as HTMLInputElement).value);
    form.set("cf-turnstile-response", token);
    if (photo) form.set("photo", photo, "photo.jpg");

    try {
      const response = await fetch("/api/biodata", { method: "POST", body: form });
      const body = await response.json();
      if (response.ok) {
        setResult(body);
        return;
      }
      setFailure(body.error ?? "Something went wrong. Please try again.");
      if (body.fields) showErrors(body.fields);
    } catch {
      setFailure("We lost the connection. Check your email in a few minutes before trying again.");
    } finally {
      setSending(false);
      // A bot-check token works once, so fetch a new one for any retry.
      setToken("");
      setAttempt((n) => n + 1);
    }
  }

  function next() {
    if (isLast) return void submit();
    const found = validateProfile(values, fields).errors;
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    goTo(step + 1);
  }

  if (result) {
    return (
      <Success
        result={result}
        firstName={values.firstName?.trim() ?? ""}
        onAgain={() => {
          setResult(null);
          setValues({});
          setPhoto(null);
          goTo(0);
        }}
      />
    );
  }

  return (
    <>
      <div className="mb-5">
        <p className="text-sm font-bold text-muted">Step {step + 1} of {STEPS.length}</p>
        <div
          className="mt-2 flex gap-1.5"
          role="progressbar"
          aria-label="Form progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
        >
          {STEPS.map((s, i) => (
            <span key={s.id} className={`h-2 flex-1 rounded-full ${i <= step ? "bg-rani" : "bg-line"}`} />
          ))}
        </div>
      </div>

      <form
        className="card"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!sending) next();
        }}
      >
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-extrabold outline-none sm:text-4xl">{current.title}</h1>
        <p className="mb-6 mt-2 text-muted">{current.intro}</p>

        <fieldset disabled={sending} className="min-w-0">
          {step === 0 && <PhotoInput photo={photo} onChange={setPhoto} />}
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <Field
                key={field.name}
                field={field}
                value={values[field.name] ?? ""}
                error={errors[field.name]}
                maxDate={latestBirthDate()}
                onChange={(value) => {
                  setValues((v) => ({ ...v, [field.name]: value }));
                  setErrors((e) => ({ ...e, [field.name]: undefined }));
                }}
              />
            ))}
          </div>

          {/* Left empty by people; filled in by naive bots. */}
          <div className="absolute -left-[999rem]" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          {isLast && (
            <p className="mt-5 text-sm">
              Read the <Link href="/privacy" target="_blank" className="font-bold text-rani underline">Privacy Policy</Link>{" "}
              and <Link href="/terms" target="_blank" className="font-bold text-rani underline">Terms</Link> (they open in a new tab).
            </p>
          )}
          {isLast && turnstileSiteKey && (
            <div className="mt-5"><Turnstile key={attempt} siteKey={turnstileSiteKey} onToken={setToken} /></div>
          )}
        </fieldset>

        {failure && <p role="alert" className="mt-5 rounded-2xl bg-blush p-4 font-bold text-rani-dark">{failure}</p>}

        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button type="button" className="btn btn-secondary" disabled={sending} onClick={() => goTo(step - 1)}>Back</button>
          ) : (
            <span />
          )}
          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? "Creating…" : isLast ? "Create my biodata" : "Next"}
          </button>
        </div>
        <p role="status" className="mt-3 text-right text-sm text-muted">
          {sending ? "Writing your biodata. This can take up to a minute, so keep this tab open." : ""}
        </p>
      </form>
    </>
  );
}
