import "server-only";
import type { Photo } from "@/lib/profile/photo";
import type { Profile } from "@/lib/profile/schema";
import { saveDemoDocument } from "./demo";
import { buildDocument, documentTitle } from "./document";
import { createGoogleDoc, deleteFile, shareWithAnyone, shareWithPerson } from "./google";
import { addToInviteList } from "./luma-contacts";
import { templateProse, writeProse } from "./prose";

export type CreateResult = {
  url: string;
  demo: boolean;
  /** Addresses Google accepted for an email with the link. */
  emailed: string[];
  onInviteList: boolean;
};

const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));

export async function createBiodata(profile: Profile, photo: Photo | null, mode: "live" | "demo"): Promise<CreateResult> {
  if (mode === "demo") {
    const id = await saveDemoDocument(await buildDocument(profile, templateProse(profile), photo));
    return { url: `/api/demo-doc/${id}`, demo: true, emailed: [], onInviteList: false };
  }

  const prose = await writeProse(profile);
  const doc = await createGoogleDoc(documentTitle(profile), await buildDocument(profile, prose, photo));

  try {
    await shareWithAnyone(doc.id);
  } catch (error) {
    // A link nobody can open is useless, and the file holds personal details: remove it.
    await deleteFile(doc.id).catch((e) => console.error(`Orphaned biodata ${doc.id}: ${reason(e)}`));
    throw error;
  }

  // From here the member has a working link, so a later failure is reported, not fatal.
  const emailed: string[] = [];
  const recipients: [string | undefined, "writer" | "reader"][] = [
    [profile.email, "writer"],
    [profile.parentEmail, "reader"],
  ];
  for (const [email, role] of recipients) {
    if (!email || emailed.includes(email)) continue;
    try {
      await shareWithPerson(doc.id, email, role);
      emailed.push(email);
    } catch (error) {
      console.error(`Could not email biodata ${doc.id}: ${reason(error)}`);
    }
  }

  let onInviteList = true;
  try {
    await addToInviteList(profile);
  } catch (error) {
    onInviteList = false;
    // The document id lets the host find the address and add it by hand.
    console.error(`ACTION NEEDED: add the owner of biodata ${doc.id} to Luma: ${reason(error)}`);
  }

  return { url: doc.url, demo: false, emailed, onInviteList };
}
