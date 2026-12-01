import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { biodata, biodataPhoto } from "@/db/schema";
import { ACCENTS, TEMPLATES, type AccentKey, type TemplateKey } from "./options";
import { parseBiodata } from "./schema";

export type StoredBiodata = ReturnType<typeof toStored>;

function toStored(row: typeof biodata.$inferSelect, photoUpdatedAt: Date | null) {
  return {
    userId: row.userId,
    data: parseBiodata(row.data).data,
    template: (Object.hasOwn(TEMPLATES, row.template) ? row.template : "heritage") as TemplateKey,
    accent: (Object.hasOwn(ACCENTS, row.accent) ? row.accent : "maroon") as AccentKey,
    shareToken: row.shareToken,
    shareContact: row.shareContact,
    updatedAt: row.updatedAt,
    photoVersion: photoUpdatedAt ? photoUpdatedAt.getTime() : null,
  };
}

export async function getPhotoVersion(userId: string): Promise<number | null> {
  const [row] = await getDb()
    .select({ updatedAt: biodataPhoto.updatedAt })
    .from(biodataPhoto)
    .where(eq(biodataPhoto.userId, userId));
  return row ? row.updatedAt.getTime() : null;
}

export async function getBiodata(userId: string) {
  const [result] = await getDb()
    .select({ row: biodata, photoUpdatedAt: biodataPhoto.updatedAt })
    .from(biodata)
    .leftJoin(biodataPhoto, eq(biodataPhoto.userId, biodata.userId))
    .where(eq(biodata.userId, userId));
  return result ? toStored(result.row, result.photoUpdatedAt) : null;
}

export async function getSharedBiodata(token: string) {
  if (!/^[A-Za-z0-9_-]{32}$/.test(token)) return null;
  const [result] = await getDb()
    .select({ row: biodata, photoUpdatedAt: biodataPhoto.updatedAt })
    .from(biodata)
    .leftJoin(biodataPhoto, eq(biodataPhoto.userId, biodata.userId))
    .where(eq(biodata.shareToken, token));
  return result ? toStored(result.row, result.photoUpdatedAt) : null;
}
