import type { Metadata } from "next";
import { Page } from "@/components/page";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

const SECTIONS = [
  ["What we store", "When you sign in with Google we store your name, email address, profile picture link and sign-in session details (including IP address and browser type). We also store the biodata answers and photo you choose to add."],
  ["Who can see it", "Your biodata is private to your account. If you create a share link, anyone who has that link can view it. Phone, email and contact person are left out of the shared page unless you turn them on."],
  ["Share links", "Shared pages ask search engines not to index them. Turning a link off stops it working immediately, but it cannot recall copies, screenshots or PDFs someone has already saved."],
  ["Events", "Events are run through Luma. When you register, you give your details to Luma and the event host under Luma's own terms and privacy policy. Pages that list events load Luma's checkout script and cover images from Luma."],
  ["Cookies", "We set the cookies needed to sign you in and keep you signed in."],
  ["Deleting your data", "You can delete your account from your dashboard. This removes your account, biodata and photo from our live database. Backups kept by a hosting provider may persist for a limited period."],
];

export default function PrivacyPage() {
  return (
    <Page>
      <div className="shell max-w-3xl py-14">
        <h1 className="text-4xl font-semibold">Privacy</h1>
        <p className="mt-3 text-muted">How {site.name} handles your information, in plain language.</p>
        {SECTIONS.map(([title, body]) => (
          <section key={title} className="mt-8">
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 leading-relaxed text-muted">{body}</p>
          </section>
        ))}
      </div>
    </Page>
  );
}
