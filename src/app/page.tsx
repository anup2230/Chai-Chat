import Link from "next/link";
import { connection } from "next/server";
import { BiodataSheet } from "@/components/biodata/sheet";
import { EventCard } from "@/components/events/event-card";
import { LumaCheckout } from "@/components/events/luma-checkout";
import { Divider, Mandala } from "@/components/motifs";
import { Page } from "@/components/page";
import { ACCENTS, TEMPLATES, type AccentKey, type TemplateKey } from "@/lib/biodata/options";
import { SAMPLE_BIODATA } from "@/lib/biodata/sample";
import { getEvents } from "@/lib/events";

const STEPS = [
  ["Sign in with Google", "One tap with your Gmail account. There is no new password to remember."],
  ["Answer a few questions", "Six short steps cover you, your faith, your work and your family. Save and return any time."],
  ["Choose a design and share", "Download a print-ready PDF, or send a private link you can switch off whenever you like."],
];

const PRIVACY = [
  ["Private by default", "Nobody else can see your biodata until you create a share link."],
  ["Contact details stay back", "Shared links leave out your phone and email unless you choose to show them."],
  ["You can switch it off", "Turn off a link and it stops working. A new link gets a new address."],
  ["Delete everything", "Remove your account, biodata and photo yourself, from your dashboard."],
];

const FAQ = [
  ["Can a parent create a biodata for their son or daughter?", "Yes. Choose who you are creating it for in the first step, and add yourself as the contact person. Please do it with their knowledge and consent."],
  ["Do I have to share my community, gotra or horoscope?", "No. Those are optional, and anything left blank is simply left off the page."],
  ["Who can use this?", "Adults aged 18 and over. It is designed for Hindu and Indian singles and their families."],
  ["Is there a public directory of members?", "No. Your biodata is not listed or searchable here. You decide who receives it."],
  ["How do event registrations work?", "Events are hosted on Luma. Registering opens Luma’s checkout, and the host sends confirmations from there."],
];

const SHOWCASE: [TemplateKey, AccentKey][] = [
  ["heritage", "maroon"],
  ["modern", "peacock"],
  ["minimal", "indigo"],
];

export default async function Home({ searchParams }: PageProps<"/">) {
  await connection();
  const [{ status, events }, params] = await Promise.all([getEvents("upcoming"), searchParams]);
  const upcoming = events.slice(0, 3);

  return (
    <Page>
      {params.deleted && (
        <p role="status" className="bg-peacock px-5 py-3 text-center text-sm font-medium text-paper">
          Your account and biodata were deleted.
        </p>
      )}

      <section className="relative overflow-hidden bg-plum text-paper">
        <Mandala className="pointer-events-none absolute -right-40 -top-40 w-[46rem] text-marigold/20" />
        <div className="shell relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <p className="font-deva text-lg text-marigold" lang="sa">॥ शुभ आरम्भ ॥</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] sm:text-6xl">
              A biodata that sounds like <em className="text-marigold">you</em>.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-paper/80">
              Build an elegant marriage biodata in minutes, keep it private until you choose to share it, and meet other
              Hindu and Indian singles at hosted events.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/biodata/edit" className="btn btn-light">Create your biodata</Link>
              <Link href="/events" className="btn border border-paper/35 text-paper hover:border-marigold hover:text-marigold">
                Browse events
              </Link>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-sm">
            <div
              className="relative max-h-[34rem] rotate-2 overflow-hidden rounded-lg [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
              aria-hidden="true"
            >
              <div className="[&_.sheet]:text-[11.5px]">
                <BiodataSheet data={SAMPLE_BIODATA} template="heritage" accent="maroon" />
              </div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-paper/60">Sample biodata with invented details</figcaption>
          </figure>
        </div>
      </section>

      <section id="how" className="shell scroll-mt-6 py-20">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 text-4xl font-semibold">From blank page to ready to send</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="card">
              <span className="font-display text-5xl text-marigold" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-4 text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-sand/60 py-20">
        <div className="shell">
          <div className="text-center">
            <p className="eyebrow">Three designs</p>
            <h2 className="mt-3 text-4xl font-semibold">Rooted, modern or quietly simple</h2>
            <Divider className="mx-auto mt-5 w-40 text-marigold" />
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {SHOWCASE.map(([template, accent]) => (
              <figure key={template}>
                <div className="h-[26rem] overflow-hidden rounded-2xl border border-line bg-white shadow-lift" aria-hidden="true">
                  <div className="[&_.sheet]:text-[9.5px] [&_.sheet]:shadow-none">
                    <BiodataSheet data={SAMPLE_BIODATA} template={template} accent={accent} />
                  </div>
                </div>
                <figcaption className="mt-4 text-center">
                  <span className="font-display text-xl font-semibold">{TEMPLATES[template].label}</span>
                  <span className="block text-sm text-muted">
                    {TEMPLATES[template].note} · shown in {ACCENTS[accent].label.toLowerCase()}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Events</p>
            <h2 className="mt-3 text-4xl font-semibold">Coming up</h2>
          </div>
          <Link href="/events" className="btn btn-secondary">All events</Link>
        </div>
        {status === "sample" && <p className="mt-3 text-sm text-muted">Showing sample events until Luma is connected.</p>}
        {upcoming.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <EventCard key={event.id} event={event} sample={status === "sample"} />
            ))}
          </div>
        ) : (
          <p className="card mt-8 text-center text-muted">New dates will appear here soon.</p>
        )}
      </section>

      <section className="bg-plum py-20 text-paper">
        <div className="shell">
          <p className="eyebrow !text-marigold">Privacy</p>
          <h2 className="mt-3 max-w-xl text-4xl font-semibold">Your story is yours to share</h2>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-paper/15 sm:grid-cols-2 lg:grid-cols-4">
            {PRIVACY.map(([title, body]) => (
              <li key={title} className="bg-plum p-6">
                <h3 className="text-xl font-semibold text-marigold">{title}</h3>
                <p className="mt-2 text-sm text-paper/75">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow">Questions</p>
          <h2 className="mt-3 text-4xl font-semibold">Good to know</h2>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map(([question, answer]) => (
            <details key={question} className="group py-4">
              <summary className="flex cursor-pointer list-none justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <span className="text-sindoor transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-2 text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      {status === "live" && <LumaCheckout />}
    </Page>
  );
}
