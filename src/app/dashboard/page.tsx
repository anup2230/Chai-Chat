import type { Metadata } from "next";
import Link from "next/link";
import { EventCard } from "@/components/events/event-card";
import { LumaCheckout } from "@/components/events/luma-checkout";
import { Page } from "@/components/page";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteAccount, signOut } from "@/lib/biodata/actions";
import { getBiodata } from "@/lib/biodata/queries";
import { completeness } from "@/lib/biodata/schema";
import { getEvents } from "@/lib/events";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser("/dashboard");
  const [stored, { status, events }, params] = await Promise.all([
    getBiodata(user.id),
    getEvents("upcoming"),
    searchParams,
  ]);
  const progress = completeness(stored?.data ?? {});
  const firstName = user.name.split(" ")[0] || "there";

  return (
    <Page>
      <div className="shell py-10">
        <p className="eyebrow">Namaste</p>
        <h1 className="mt-2 text-4xl font-semibold">Hello, {firstName}</h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="card" aria-labelledby="biodata-heading">
            <h2 id="biodata-heading" className="text-2xl font-semibold">
              {!stored ? "Start your biodata" : progress.isComplete ? "Your biodata is ready" : "Finish your biodata"}
            </h2>
            <div className="mt-5 flex items-center gap-5">
              <div
                className="grid size-24 shrink-0 place-items-center rounded-full"
                style={{ background: `conic-gradient(var(--color-marigold) ${progress.percent}%, var(--color-sand) 0)` }}
              >
                <span className="grid size-19 place-items-center rounded-full bg-paper font-display text-xl font-semibold">
                  {progress.percent}%
                </span>
              </div>
              <p className="text-muted">
                {progress.isComplete
                  ? "All the essentials are in. Preview it, download the PDF or share a private link."
                  : `Still to add: ${progress.missing.slice(0, 4).join(", ")}${progress.missing.length > 4 ? ` and ${progress.missing.length - 4} more` : ""}.`}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/biodata/edit" className="btn btn-primary">{stored ? "Edit biodata" : "Create biodata"}</Link>
              {stored && <Link href="/biodata" className="btn btn-secondary">Preview and download</Link>}
            </div>
          </section>

          <section className="card" aria-labelledby="share-heading">
            <h2 id="share-heading" className="text-2xl font-semibold">
              {stored?.shareToken ? "Share link is on" : "Private"}
            </h2>
            <p className="mt-3 text-muted">
              {stored?.shareToken
                ? `Anyone with your link can view your biodata. Contact details are ${stored.shareContact ? "shown" : "hidden"}.`
                : "Only you can see your biodata."}
            </p>
            {stored && <Link href="/biodata" className="btn btn-quiet mt-4 px-0">Manage sharing</Link>}
          </section>
        </div>

        <section className="mt-12" aria-labelledby="events-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="events-heading" className="text-2xl font-semibold">Upcoming events</h2>
            <Link href="/events" className="btn btn-quiet px-0">All events</Link>
          </div>
          {events.length > 0 ? (
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, 3).map((event) => (
                <EventCard key={event.id} event={event} sample={status === "sample"} />
              ))}
            </div>
          ) : (
            <p className="card mt-5 text-muted">New dates will appear here soon.</p>
          )}
        </section>

        <section className="mt-12 border-t border-line pt-8" aria-labelledby="account-heading">
          <h2 id="account-heading" className="text-2xl font-semibold">Account</h2>
          <p className="mt-2 text-muted">Signed in as {user.email}</p>
          <form action={signOut} className="mt-4">
            <SubmitButton className="btn btn-secondary">Sign out</SubmitButton>
          </form>
          <details className="mt-5" open={params.delete === "confirm"}>
            <summary className="cursor-pointer text-sm font-semibold text-sindoor">Delete my account</summary>
            <form action={deleteAccount} className="mt-3 max-w-sm space-y-3">
              <label htmlFor="confirm" className="block text-sm text-muted">
                This permanently removes your account, biodata and photo. Type <strong>DELETE</strong> to confirm.
              </label>
              <input id="confirm" name="confirm" className="input" autoComplete="off" required pattern="DELETE" />
              <SubmitButton className="btn bg-sindoor text-paper">Delete permanently</SubmitButton>
            </form>
          </details>
        </section>
      </div>
      {status === "live" && <LumaCheckout />}
    </Page>
  );
}
