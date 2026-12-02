import type { Metadata } from "next";
import { connection } from "next/server";
import { Page } from "@/components/page";
import { membershipUrl, Plans } from "@/components/plans";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Membership",
  description: "Create your biodata free. Join once for members-only events and early invites.",
};

export default async function MembershipPage() {
  await connection();
  const { price, refundDays } = site.membership;
  const steps = [
    ["Create your biodata", "It's free, and it puts you on our invite list."],
    ["Join on Luma", `Pay the one-time $${price} fee using the same email address.`],
    ["Get invited first", "Members hear about events early and can book members-only nights."],
  ];
  return (
    <Page>
      <div className="shell py-12">
        <p className="eyebrow">Membership</p>
        <h1 className="title mt-3 max-w-2xl">Free to start. One small fee to get closer.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          No subscription. Tickets are priced per event, and the price is shown before you book.
        </p>
        <div className="mt-10"><Plans membershipUrl={membershipUrl()} /></div>

        <h2 className="mt-16 text-3xl font-extrabold">How to join</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {steps.map(([title, body], i) => (
            <li key={title} className="card">
              <span className="font-display text-4xl font-extrabold text-marigold" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-3 text-xl font-extrabold">{title}</h3>
              <p className="mt-2 text-muted">{body}</p>
            </li>
          ))}
        </ol>

        <h2 className="mt-16 text-3xl font-extrabold">Refunds</h2>
        <p className="mt-3 max-w-2xl text-muted">
          If we don&rsquo;t send you an event invite within {refundDays} days of joining, we refund the ${price} fee.
          Ask by replying to any email from us. Ticket refunds follow the terms shown on each event.
        </p>
      </div>
    </Page>
  );
}
