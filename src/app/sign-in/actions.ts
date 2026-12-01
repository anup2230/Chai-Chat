"use server";

import { redirect } from "next/navigation";
import { getAuth, googleConfigured } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-path";

export async function signInWithGoogle(formData: FormData) {
  if (!googleConfigured) redirect("/sign-in?error=unavailable");
  const next = safeNextPath(formData.get("next"));
  const result = await getAuth().api.signInSocial({
    body: {
      provider: "google",
      callbackURL: next,
      errorCallbackURL: "/sign-in?error=oauth",
    },
  });
  redirect(result.url ?? "/sign-in?error=oauth");
}
