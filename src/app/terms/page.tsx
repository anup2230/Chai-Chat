import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { contactLine } from "@/lib/contact";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  const { price, refundDays } = site.membership;
  return (
    <ProsePage
      title="Terms"
      intro={`The ground rules for using ${site.name}.`}
      sections={[
        ["Who can use it", <p key="a">The person in a biodata must be single, aged 18 or over, and want it created. A parent or relative may fill out the form only with that person&rsquo;s permission.</p>],
        ["Your details", <p key="b">Give true information and only a photo you have the right to use. AI writes parts of the biodata and can get things wrong, so check it before you share it.</p>],
        ["Membership", <p key="c">Membership is a one-time fee of ${price}. If we send you no event invite within {refundDays} days of joining, we refund it.</p>],
        ["Events", <p key="d">Tickets are priced per event. Registration, payment and ticket refunds follow the terms shown on the Luma event page. Being invited does not guarantee a place, and attending does not guarantee a match.</p>],
        ["Conduct", <p key="e">Be honest and respectful, and don&rsquo;t share another person&rsquo;s details without permission. We may decline or remove anyone who doesn&rsquo;t. We do not run background or identity checks, so take the usual care when meeting someone new.</p>],
        ["Questions", <p key="f">{contactLine()}</p>],
      ]}
    />
  );
}
