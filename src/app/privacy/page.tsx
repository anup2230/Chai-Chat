import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { contactLine } from "@/lib/contact";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <ProsePage
      title="Privacy"
      intro="What happens to your details, in plain language."
      sections={[
        ["What we collect", <p key="a">The answers you type into the form and the photo you add. This website has no accounts and keeps no database of its own.</p>],
        ["AI writing", <p key="b">To write “About me” and “Looking for”, we send Anthropic your first name, gender, age, city, work, education, interests, family note and three personality answers, plus whether a parent filled out the form. We do not send your surname, birth date, email, phone, religion, community or photo. Anything you type inside those answers is included.</p>],
        ["Your Google Doc", <p key="c">The finished biodata, with the details you entered and your photo, is saved in ChaiChat&rsquo;s Google Drive. Anyone who has its link can read it. Google emails the link to the addresses you gave. Email and phone appear on it only if you tick that box. We cannot recall copies people have saved.</p>],
        ["Event invites", <p key="d">We add the attendee&rsquo;s name and email to our Luma calendar, tagged with city, age band and gender, so we can choose whom to invite. Our event pages show Luma&rsquo;s calendar and registration window, so Luma receives your browser details when they load. Registration, tickets and membership payments are handled by Luma and its payment provider under their own terms. You can unsubscribe from invites in any Luma email.</p>],
        ["In your browser", <p key="e">While you fill out the form, your answers and photo are held in this browser tab so a refresh doesn&rsquo;t lose them. They are cleared when you send the form or close the tab. If the “I&rsquo;m human” check is shown, Cloudflare processes it. Our hosting provider keeps standard server logs.</p>],
        ["Deleting your details", <p key="f">{contactLine()} We will delete your biodata document and remove you from our invite list.</p>],
      ]}
    />
  );
}
