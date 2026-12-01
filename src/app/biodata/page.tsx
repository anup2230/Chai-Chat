import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PrintButton } from "@/components/biodata/print-button";
import { ShareLink } from "@/components/biodata/share-link";
import { BiodataSheet } from "@/components/biodata/sheet";
import { Page } from "@/components/page";
import { SubmitButton } from "@/components/ui/submit-button";
import { disableSharing, enableSharing, setShareContact, setStyle } from "@/lib/biodata/actions";
import { ACCENTS, TEMPLATES } from "@/lib/biodata/options";
import { getBiodata } from "@/lib/biodata/queries";
import { completeness } from "@/lib/biodata/schema";
import { requireUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const user = await requireUser("/biodata");
  const stored = await getBiodata(user.id);
  // The document title becomes the suggested PDF file name.
  const name = stored?.data.fullName;
  return { title: name ? { absolute: `${name} - Biodata` } : "My biodata" };
}

export default async function BiodataPage() {
  const user = await requireUser("/biodata");
  const stored = await getBiodata(user.id);
  if (!stored) redirect("/biodata/edit");
  const progress = completeness(stored.data);

  return (
    <Page>
      <div className="shell print-bare grid items-start gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="print-bare mx-auto w-full max-w-3xl">
          <BiodataSheet
            data={stored.data}
            template={stored.template}
            accent={stored.accent}
            photoSrc={stored.photoVersion ? `/api/photo?v=${stored.photoVersion}` : null}
          />
        </div>

        <div className="no-print space-y-5">
          <section className="card !p-5">
            <h1 className="text-2xl font-semibold">Your biodata</h1>
            {!progress.isComplete && (
              <p className="mt-2 rounded-xl bg-marigold/15 p-3 text-sm">
                Still missing: {progress.missing.join(", ")}.
              </p>
            )}
            <div className="mt-4 space-y-2">
              <PrintButton />
              <Link href="/biodata/edit" className="btn btn-secondary w-full">Edit details</Link>
            </div>
            <p className="mt-3 text-xs text-muted">
              In the print window, choose “Save as PDF”. Turn off “Headers and footers” for a clean page.
            </p>
          </section>

          <section className="card !p-5" aria-labelledby="style-heading">
            <h2 id="style-heading" className="text-lg font-semibold">Design</h2>
            <form action={setStyle} className="mt-3 grid grid-cols-3 gap-2">
              {Object.entries(TEMPLATES).map(([key, t]) => (
                <SubmitButton
                  key={key}
                  name="template"
                  value={key}
                  aria-pressed={stored.template === key}
                  title={t.note}
                  className="cursor-pointer rounded-xl border border-line bg-white px-2 py-3 text-sm font-medium aria-pressed:border-maroon aria-pressed:bg-maroon/5 aria-pressed:text-maroon"
                >
                  {t.label}
                </SubmitButton>
              ))}
            </form>
            <form action={setStyle} className="mt-4 flex gap-3">
              {Object.entries(ACCENTS).map(([key, a]) => (
                <SubmitButton
                  key={key}
                  name="accent"
                  value={key}
                  aria-label={a.label}
                  aria-pressed={stored.accent === key}
                  title={a.label}
                  className="size-9 cursor-pointer rounded-full ring-offset-2 ring-offset-paper aria-pressed:ring-2 aria-pressed:ring-ink"
                  style={{ backgroundColor: a.color }}
                >
                  {""}
                </SubmitButton>
              ))}
            </form>
          </section>

          <section className="card !p-5" aria-labelledby="share-heading">
            <h2 id="share-heading" className="text-lg font-semibold">Sharing</h2>
            {stored.shareToken ? (
              <>
                <p className="mt-1 mb-3 text-sm text-muted">
                  <strong className="text-peacock">Link is on.</strong> Anyone who has it can view this biodata.
                </p>
                <ShareLink path={`/b/${stored.shareToken}`} />
                <form action={setShareContact} className="mt-1">
                  <input type="hidden" name="shareContact" value={String(!stored.shareContact)} />
                  <p className="mb-2 text-sm">
                    Contact details are <strong>{stored.shareContact ? "shown" : "hidden"}</strong> on the shared link.
                  </p>
                  <SubmitButton className="btn btn-secondary w-full">
                    {stored.shareContact ? "Hide contact details" : "Show contact details"}
                  </SubmitButton>
                </form>
                <form action={disableSharing} className="mt-2">
                  <SubmitButton className="btn btn-quiet w-full">Turn off link</SubmitButton>
                </form>
              </>
            ) : (
              <>
                <p className="mt-1 mb-3 text-sm text-muted">
                  Private. Only you can see it until you create a link.
                </p>
                <form action={enableSharing}>
                  <SubmitButton className="btn btn-secondary w-full">Create share link</SubmitButton>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </Page>
  );
}
