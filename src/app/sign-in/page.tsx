import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Mandala } from "@/components/motifs";
import { Page } from "@/components/page";
import { SubmitButton } from "@/components/ui/submit-button";
import { googleConfigured } from "@/lib/auth";
import { devLoginEnabled } from "@/lib/dev-login";
import { safeNextPath } from "@/lib/safe-path";
import { getSession } from "@/lib/session";
import { signInWithGoogle } from "./actions";

export const metadata: Metadata = { title: "Sign in" };

function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" className="size-4.5" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.97 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3.01-2.33Z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z" />
    </svg>
  );
}

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  if (await getSession()) redirect(next);

  return (
    <Page>
      <div className="shell relative grid place-items-center overflow-hidden py-20">
        <Mandala className="pointer-events-none absolute -z-0 w-[40rem] text-marigold/25" />
        <div className="card relative w-full max-w-md text-center shadow-lift">
          <h1 className="text-3xl font-semibold">Welcome</h1>
          <p className="mt-2 text-muted">Sign in to create and manage your biodata.</p>

          {params.error && (
            <p role="alert" className="mt-5 rounded-xl bg-sindoor/10 p-3 text-sm text-sindoor">
              {params.error === "unavailable"
                ? "Google sign-in isn't available yet."
                : "We couldn't sign you in. Please try again."}
            </p>
          )}

          <form action={signInWithGoogle} className="mt-6">
            <input type="hidden" name="next" value={next} />
            <SubmitButton className="btn btn-secondary w-full" disabled={!googleConfigured}>
              <GoogleMark /> Continue with Google
            </SubmitButton>
          </form>
          {!googleConfigured && (
            <p className="mt-3 text-sm text-muted">Google sign-in isn’t set up on this server yet.</p>
          )}

          {devLoginEnabled && (
            <form action={`/api/dev-login?next=${encodeURIComponent(next)}`} method="post" className="mt-3">
              <button type="submit" className="btn btn-primary w-full">Demo sign in (local only)</button>
            </form>
          )}

          <p className="mt-6 text-xs text-muted">
            We use your name, email and Google profile picture to set up your account.{" "}
            <Link href="/privacy" className="underline">Privacy</Link>
          </p>
        </div>
      </div>
    </Page>
  );
}
