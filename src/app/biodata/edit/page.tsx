import type { Metadata } from "next";
import { Builder } from "@/components/biodata/builder";
import { Page } from "@/components/page";
import { STEPS } from "@/lib/biodata/fields";
import { getBiodata, getPhotoVersion } from "@/lib/biodata/queries";
import { MIN_AGE } from "@/lib/biodata/schema";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit biodata" };

export default async function EditBiodataPage({ searchParams }: PageProps<"/biodata/edit">) {
  const user = await requireUser("/biodata/edit");
  const [stored, photoVersion, params] = await Promise.all([
    getBiodata(user.id),
    getPhotoVersion(user.id),
    searchParams,
  ]);
  const step = Math.max(0, STEPS.findIndex((s) => s.id === params.step));
  const latest = new Date();
  latest.setUTCFullYear(latest.getUTCFullYear() - MIN_AGE);

  return (
    <Page>
      <Builder
        initial={stored?.data ?? { fullName: user.name, contactEmail: user.email }}
        initialStep={step}
        template={stored?.template ?? "heritage"}
        accent={stored?.accent ?? "maroon"}
        photoVersion={photoVersion}
        maxDate={latest.toISOString().slice(0, 10)}
      />
    </Page>
  );
}
