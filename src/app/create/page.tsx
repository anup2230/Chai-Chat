import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { FormLoader } from "@/components/create/form-loader";
import { Page } from "@/components/page";
import { getMode, missingSettings, turnstileSiteKey } from "@/lib/biodata/config";

export const metadata: Metadata = {
  title: "Create my biodata",
  description: "Answer a few questions and get your biodata as a Google Doc.",
};

export default async function CreatePage() {
  await connection();
  const mode = getMode();

  return (
    <Page>
      <div className="shell max-w-2xl py-10">
        {mode === "closed" ? (
          <div className="card text-center">
            <h1 className="title">Opening soon</h1>
            <p className="mt-3 text-muted">Biodata creation isn&rsquo;t open yet. Please check back soon.</p>
            <Link href="/events" className="btn btn-primary mt-6">See events</Link>
          </div>
        ) : (
          <>
            {mode === "demo" && (
              <p role="note" className="mb-5 rounded-2xl bg-marigold/25 p-4 text-sm">
                <strong>Demo mode</strong> (local only). Nothing is sent anywhere. Missing: {missingSettings().join(", ")}.
              </p>
            )}
            <FormLoader turnstileSiteKey={turnstileSiteKey()} />
          </>
        )}
      </div>
    </Page>
  );
}
