import Link from "next/link";
import { site } from "@/lib/site";

export function Plans({ membershipUrl }: { membershipUrl: string | null }) {
  const { price, refundDays } = site.membership;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="card flex flex-col">
        <h3 className="text-2xl font-extrabold">Free</h3>
        <p className="mt-2 font-display text-5xl font-extrabold">$0</p>
        <ul className="mt-5 space-y-2 text-muted">
          <li>✓ AI-written biodata</li>
          <li>✓ A share link for your family</li>
          <li>✓ Invites to open events</li>
          <li>✓ Pay per ticket</li>
        </ul>
        <Link href="/create" className="btn btn-secondary mt-auto self-start">Create my biodata</Link>
      </section>
      <section className="card flex flex-col !bg-night text-white">
        <h3 className="text-2xl font-extrabold text-marigold">Member</h3>
        <p className="mt-2 font-display text-5xl font-extrabold">
          ${price} <span className="text-lg font-bold text-white/70">once</span>
        </p>
        <ul className="mt-5 space-y-2 text-white/80">
          <li>✓ Everything in Free</li>
          <li>✓ Members-only events</li>
          <li>✓ Invited first</li>
          <li>✓ Pay per ticket</li>
        </ul>
        <p className="mt-4 text-sm text-white/70">
          No invite within {refundDays} days? We refund the ${price}.
        </p>
        <div className="mt-auto pt-6">
          {membershipUrl ? (
            <a href={membershipUrl} target="_blank" rel="noreferrer" className="btn btn-marigold">Become a member</a>
          ) : (
            <p className="inline-block rounded-full border-2 border-white/25 px-5 py-2.5 text-sm font-bold">Membership opens soon</p>
          )}
        </div>
      </section>
    </div>
  );
}

/** Only https links are rendered, so a mistyped setting cannot produce a script URL. */
export function membershipUrl(): string | null {
  const value = process.env.LUMA_MEMBERSHIP_URL;
  return value?.startsWith("https://") ? value : null;
}
