import { NextResponse, type NextRequest } from "next/server";
import { getMode, turnstileSiteKey } from "@/lib/biodata/config";
import { createBiodata } from "@/lib/biodata/create";
import { createLimiter, passesBotCheck } from "@/lib/biodata/guard";
import { MAX_PHOTO_BYTES, readJpeg } from "@/lib/profile/photo";
import { validateProfile } from "@/lib/profile/schema";

/** Writing, uploading and sharing takes several round trips. */
export const maxDuration = 120;

const HOUR = 60 * 60 * 1000;
const byAddress = createLimiter(8, HOUR);
const byEmail = createLimiter(3, 24 * HOUR);

const fail = (status: number, error: string, extra: object = {}) =>
  NextResponse.json({ error, ...extra }, { status });

export async function POST(request: NextRequest) {
  const mode = getMode();
  if (mode === "closed") return fail(503, "Biodata creation isn't open yet. Please check back soon.");

  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return fail(403, "Request refused.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_PHOTO_BYTES + 100_000) {
    return fail(413, "That upload is too large. Try a smaller photo.");
  }

  let form: FormData;
  let answers: unknown;
  try {
    form = await request.formData();
    answers = JSON.parse(String(form.get("answers")));
  } catch {
    return fail(400, "We couldn't read that submission. Please try again.");
  }
  // Hidden field that people never see; bots tend to fill it.
  if (form.get("website")) return fail(400, "Request refused.");

  const { data, errors } = validateProfile(answers);
  if (Object.keys(errors).length > 0) return fail(422, "Some answers need another look.", { fields: errors });

  let photo = null;
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_PHOTO_BYTES) return fail(413, "That photo is too large. Try a smaller one.");
    photo = readJpeg(Buffer.from(await file.arrayBuffer()));
    if (!photo) return fail(422, "We couldn't read that photo. Try another one.");
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (turnstileSiteKey() && !(await passesBotCheck(String(form.get("cf-turnstile-response") ?? ""), ip))) {
    return fail(403, "Please complete the “I'm human” check and try again.");
  }
  if (mode === "live" && (!byAddress.take(ip) || !byEmail.take(data.email!.toLowerCase()))) {
    return fail(429, "That's a lot of biodatas. Please try again later.");
  }

  try {
    return NextResponse.json(await createBiodata(data, photo, mode));
  } catch (error) {
    console.error("Biodata creation failed:", error instanceof Error ? error.message : error);
    return fail(502, "We couldn't create your biodata just now. Your answers are still here, so please try again.");
  }
}
