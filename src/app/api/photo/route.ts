import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { getDb } from "@/db";
import { biodataPhoto } from "@/db/schema";
import { getSharedBiodata } from "@/lib/biodata/queries";
import { getSession } from "@/lib/session";

/** Serves the signed-in member's photo, or a shared one when a live share token is given. */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("share");
  const userId = token
    ? (await getSharedBiodata(token))?.userId
    : (await getSession())?.user.id;
  if (!userId) return new Response(null, { status: 404 });

  const [photo] = await getDb().select().from(biodataPhoto).where(eq(biodataPhoto.userId, userId));
  if (!photo) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": photo.mimeType,
      // Revoking a share link or signing out must take effect immediately.
      "Cache-Control": "private, no-store",
    },
  });
}
