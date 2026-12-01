"use server";

import { randomBytes } from "node:crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { biodata, biodataPhoto, user as userTable } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import { ACCENTS, TEMPLATES } from "./options";
import { MAX_PHOTO_BYTES, sniffImageType } from "./photo";
import { getPhotoVersion } from "./queries";
import { parseBiodata, type ParseResult } from "./schema";

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/biodata");
  revalidatePath("/biodata/edit");
}

export async function saveBiodata(input: unknown): Promise<{ errors: ParseResult["errors"] }> {
  const user = await requireUser("/biodata/edit");
  const { data, errors } = parseBiodata(input);

  // An invalid answer keeps its last saved value instead of being erased.
  const [existing] = await getDb()
    .select({ data: biodata.data })
    .from(biodata)
    .where(eq(biodata.userId, user.id));
  const previous = parseBiodata(existing?.data).data;
  for (const key of Object.keys(errors) as (keyof typeof errors)[]) {
    if (previous[key]) data[key] = previous[key];
  }

  await getDb()
    .insert(biodata)
    .values({ userId: user.id, data })
    .onConflictDoUpdate({ target: biodata.userId, set: { data, updatedAt: sql`now()` } });
  refresh();
  return { errors };
}

export async function savePhoto(formData: FormData): Promise<{ error?: string; version?: number }> {
  const user = await requireUser("/biodata/edit");
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo." };
  if (file.size > MAX_PHOTO_BYTES) return { error: "That photo is too large. Try a smaller one." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const mimeType = sniffImageType(bytes);
  if (!mimeType) return { error: "Use a JPEG, PNG or WebP image." };

  await getDb()
    .insert(biodataPhoto)
    .values({ userId: user.id, mimeType, bytes })
    .onConflictDoUpdate({
      target: biodataPhoto.userId,
      set: { mimeType, bytes, updatedAt: new Date() },
    });
  refresh();
  return { version: (await getPhotoVersion(user.id)) ?? undefined };
}

export async function removePhoto(): Promise<void> {
  const user = await requireUser("/biodata/edit");
  await getDb().delete(biodataPhoto).where(eq(biodataPhoto.userId, user.id));
  refresh();
}

export async function setStyle(formData: FormData): Promise<void> {
  const user = await requireUser("/biodata");
  const template = formData.get("template");
  const accent = formData.get("accent");
  const set: Partial<typeof biodata.$inferInsert> = {};
  if (typeof template === "string" && Object.hasOwn(TEMPLATES, template)) set.template = template;
  if (typeof accent === "string" && Object.hasOwn(ACCENTS, accent)) set.accent = accent;
  if (Object.keys(set).length === 0) return;
  await getDb().update(biodata).set(set).where(eq(biodata.userId, user.id));
  refresh();
}

export async function enableSharing(): Promise<void> {
  const user = await requireUser("/biodata");
  // Only issue a token when none exists, so a double submit keeps the first link.
  await getDb()
    .update(biodata)
    .set({ shareToken: randomBytes(24).toString("base64url") })
    .where(and(eq(biodata.userId, user.id), isNull(biodata.shareToken)));
  refresh();
}

export async function disableSharing(): Promise<void> {
  const user = await requireUser("/biodata");
  await getDb()
    .update(biodata)
    .set({ shareToken: null, shareContact: false })
    .where(eq(biodata.userId, user.id));
  refresh();
}

export async function setShareContact(formData: FormData): Promise<void> {
  const user = await requireUser("/biodata");
  await getDb()
    .update(biodata)
    .set({ shareContact: formData.get("shareContact") === "true" })
    .where(eq(biodata.userId, user.id));
  refresh();
}

export async function signOut(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/");
}

export async function deleteAccount(formData: FormData): Promise<void> {
  const user = await requireUser("/dashboard");
  if (formData.get("confirm") !== "DELETE") redirect("/dashboard?delete=confirm");
  await getAuth().api.signOut({ headers: await headers() });
  // Sessions, accounts, biodata and photo are removed by cascading foreign keys.
  await getDb().delete(userTable).where(eq(userTable.id, user.id));
  redirect("/?deleted=1");
}
