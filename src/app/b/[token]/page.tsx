import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PrintButton } from "@/components/biodata/print-button";
import { BiodataSheet } from "@/components/biodata/sheet";
import { Wordmark } from "@/components/site-header";
import { getSharedBiodata } from "@/lib/biodata/queries";
import { withoutContact } from "@/lib/biodata/schema";

const load = cache(getSharedBiodata);

export async function generateMetadata({ params }: PageProps<"/b/[token]">): Promise<Metadata> {
  const shared = await load((await params).token);
  const name = shared?.data.fullName;
  return {
    title: name ? { absolute: `${name} - Biodata` } : "Shared biodata",
    robots: { index: false, follow: false },
  };
}

export default async function SharedBiodataPage({ params }: PageProps<"/b/[token]">) {
  const { token } = await params;
  const shared = await load(token);
  if (!shared) notFound();
  // Contact details are removed on the server, so they never reach the browser unless allowed.
  const data = shared.shareContact ? shared.data : withoutContact(shared.data);

  return (
    <main className="print-bare mx-auto w-full max-w-3xl px-4 py-6">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Wordmark />
        <PrintButton className="btn btn-primary" />
      </div>
      <BiodataSheet
        data={data}
        template={shared.template}
        accent={shared.accent}
        photoSrc={shared.photoVersion ? `/api/photo?share=${token}&v=${shared.photoVersion}` : null}
      />
      <p className="no-print mt-6 text-center text-sm text-muted">
        Shared privately. Please don’t forward it without permission.{" "}
        <Link href="/" className="font-semibold text-maroon underline underline-offset-4">Create your own biodata</Link>
      </p>
    </main>
  );
}
