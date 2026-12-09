import Link from "next/link";
import { connection } from "next/server";
import { BiodataPreview } from "@/components/biodata-preview";
import { EventCard } from "@/components/events/event-card";
import { LumaCheckout } from "@/components/events/luma-checkout";
import { SeriesGrid } from "@/components/events/series-grid";
import { FaqList } from "@/components/faq-list";
import { CoupleChai, Sparkle, Wave } from "@/components/motifs";
import { Page } from "@/components/page";
import { getEvents } from "@/lib/events";
import { FAQ } from "@/lib/faq";
import { site } from "@/lib/site";

const STEPS = [
  { title: "Fill out your details", body: "A few minutes of easy questions. A parent can help, or do it for you with your OK.", tint: "bg-blush", tilt: "-rotate-6" },
  { title: "We create your biodata", body: "It arrives as a Google Doc with your story written up and your details laid out.", tint: "bg-mint", tilt: "rotate-3" },
  { title: "Get invited to events", body: "Say yes, show up and meet people who came for the same reason you did.", tint: "bg-lilac", tilt: "-rotate-3" },
];

const CHAT = [
  { from: "You", text: "Made my biodata. Here's the link 👀", mine: true },
  { from: "Mum", text: "Opening it now!", mine: false },
  { from: "Dad", text: "Forwarding to your mausi.", mine: false },
  { from: "You", text: "…that was fast.", mine: true },
];

export default async function Home() {
  await connection();
  const { status, events } = await getEvents("upcoming");
  const upcoming = events.slice(0, 3);

  return (
    <Page>
      <section className="shell grid items-center gap-8 pb-14 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-20 lg:pt-14">
        <div>
          <p className="eyebrow">For Hindu and Indian singles in their 20s to 40s</p>
          <h1 className="mt-5 text-[2.7rem] leading-[1.02] sm:text-6xl">
            Fill out your details, <span className="squiggle text-rani">we&rsquo;ll create your biodata,</span> and
            invite you to events.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            Less swiping, more chai. A biodata you&rsquo;ll actually want to send home, and real rooms to meet people in.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/create" className="btn btn-primary">Create my biodata</Link>
            <Link href="/events" className="btn btn-secondary">See events</Link>
          </div>
          <p className="mt-4 text-sm font-semibold text-muted">Your biodata is free. No password needed.</p>
        </div>
        <CoupleChai className="mx-auto w-full max-w-lg" />
      </section>

      <Wave className="block h-8 w-full text-paper sm:h-12" />
      <section id="how" className="scroll-mt-20 bg-paper pb-20 pt-10 lg:pb-24">
        <div className="shell">
          <p className="eyebrow">How it works</p>
          <h2 className="title mt-4 max-w-xl">You do one thing. Then you show up.</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className={`rounded-3xl p-7 ${step.tint}`}>
                <span
                  className={`grid size-12 place-items-center rounded-full border-2 border-ink bg-paper font-display text-2xl font-extrabold ${step.tilt}`}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 text-2xl">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/75">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Wave className="block h-8 w-full rotate-180 text-paper sm:h-12" />

      <section className="shell grid items-center gap-14 py-16 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="eyebrow">Your biodata</p>
          <h2 className="title mt-4">Biodata, but make it <span className="squiggle">you.</span></h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Tell us about your ideal Sunday and who you&rsquo;re looking for. AI turns it into a warm, readable
            introduction. Your education, family and roots appear exactly as you typed them.
          </p>
          <Link href="/create" className="btn btn-primary mt-8">Create my biodata</Link>
        </div>
        <BiodataPreview />
      </section>

      <Wave className="block h-8 w-full text-lilac sm:h-12" />
      <section className="bg-lilac pb-20 pt-10 lg:pb-24">
        <div className="shell grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow !bg-paper">Share it</p>
            <h2 className="title mt-4">Ready for the family group chat.</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/75">
              One link your parents, aunties and cousins can open on any phone. Your contact details stay off it unless
              you choose to print them.
            </p>
          </div>
          <figure className="mx-auto w-full max-w-sm">
            <ul className="space-y-3">
              {CHAT.map((message) => (
                <li key={message.text} className={`flex ${message.mine ? "justify-end" : ""}`}>
                  <p className={`max-w-[80%] rounded-3xl px-5 py-3 font-semibold shadow-lift ${message.mine ? "rounded-br-md bg-rani text-white" : "rounded-bl-md bg-paper"}`}>
                    <span className={`block text-xs font-extrabold ${message.mine ? "text-white/75" : "text-rani"}`}>{message.from}</span>
                    {message.text}
                  </p>
                </li>
              ))}
            </ul>
            <figcaption className="mt-4 text-center text-xs text-muted">An imagined chat</figcaption>
          </figure>
        </div>
      </section>
      <Wave className="block h-8 w-full rotate-180 text-lilac sm:h-12" />

      <section className="shell py-16 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Events</p>
            <h2 className="title mt-4">Meet in real life.</h2>
          </div>
          <Link href="/events" className="btn btn-secondary btn-small">All events</Link>
        </div>
        <div className="mt-10">
          {upcoming.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <SeriesGrid />
          )}
        </div>
      </section>

      <section className="shell grid gap-10 pb-20 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <p className="eyebrow">Questions</p>
          <h2 className="title mt-4">Good to know</h2>
          <Link href="/faq" className="mt-4 inline-block font-extrabold text-rani-dark underline-offset-4 hover:underline">All questions</Link>
        </div>
        <FaqList items={FAQ.slice(0, 5)} />
      </section>

      <section className="shell pb-20">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-rani px-6 py-16 text-center text-white sm:py-20">
          <Sparkle className="absolute left-[8%] top-10 size-8 text-marigold" />
          <Sparkle className="absolute bottom-12 left-[16%] size-5 text-white/60" />
          <Sparkle className="absolute right-[10%] top-14 size-6 text-white/70" />
          <Sparkle className="absolute bottom-10 right-[18%] size-9 text-marigold" />
          <h2 className="title mx-auto max-w-2xl">Your next chai could be the one.</h2>
          <p className="mt-4 text-lg text-white/85">{site.tagline}</p>
          <Link href="/create" className="btn btn-marigold mt-8">Create my biodata</Link>
        </div>
      </section>
      {status === "live" && <LumaCheckout />}
    </Page>
  );
}
