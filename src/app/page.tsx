import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { BiodataPreview } from "@/components/biodata-preview";
import { EventCard } from "@/components/events/event-card";
import { LumaCheckout } from "@/components/events/luma-checkout";
import { SeriesGrid } from "@/components/events/series-grid";
import { FaqList } from "@/components/faq-list";
import { Page } from "@/components/page";
import { membershipUrl, Plans } from "@/components/plans";
import { getEvents } from "@/lib/events";
import { FAQ } from "@/lib/faq";
import { site } from "@/lib/site";

const STEPS = [
  { title: "Fill out your details", body: "A few minutes of easy questions. A parent can help, or do it for you with your OK.", photo: "/photos/chai-glass.jpg" },
  { title: "We create your biodata", body: "It arrives as a Google Doc with your story written up and your details laid out.", photo: "/photos/marigold.jpg" },
  { title: "Get invited to events", body: "Say yes, show up and meet people who came for the same reason you did.", photo: "/photos/lights.jpg" },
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
      <section className="shell grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div>
          <p className="eyebrow">For Hindu and Indian singles in their 20s to 40s</p>
          <h1 className="mt-4 text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl">
            Fill out your details, <span className="text-rani">we&rsquo;ll create your biodata,</span> and invite you to
            events.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Less swiping, more chai. A biodata you&rsquo;ll actually want to send home, and real rooms to meet people in.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/create" className="btn btn-primary">Create my biodata</Link>
            <Link href="/events" className="btn btn-secondary">See events</Link>
          </div>
          <p className="mt-4 text-sm font-medium text-muted">Your biodata is free. No password needed.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-[2.5rem] shadow-lift">
            <Image src="/photos/two-cups.jpg" alt="Two people holding cups of coffee across a table" fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] shadow-lift">
            <Image src="/photos/chai.jpg" alt="Two cups of chai" fill loading="eager" sizes="(min-width: 1024px) 250px, 50vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] shadow-lift">
            <Image src="/photos/diya.jpg" alt="A lit diya" fill loading="eager" sizes="(min-width: 1024px) 250px, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section id="how" className="scroll-mt-4 bg-paper py-20">
        <div className="shell">
          <p className="eyebrow">How it works</p>
          <h2 className="title mt-3">You do one thing. Then you show up.</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="overflow-hidden rounded-[2rem] bg-cream">
                <div className="relative aspect-[4/3]">
                  <Image src={step.photo} alt="" fill sizes="(min-width: 768px) 360px, 100vw" className="object-cover" />
                  <span className="absolute bottom-3 left-3 grid size-12 place-items-center rounded-full bg-marigold font-display text-xl font-extrabold text-night" aria-hidden="true">
                    {i + 1}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-extrabold">{step.title}</h3>
                  <p className="mt-2 text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Your biodata</p>
          <h2 className="title mt-3">Biodata, but make it you.</h2>
          <p className="mt-5 text-lg text-muted">
            Tell us about your ideal Sunday and who you&rsquo;re looking for. AI turns it into a warm, readable
            introduction. Your education, family and roots appear exactly as you typed them.
          </p>
          <Link href="/create" className="btn btn-primary mt-8">Create my biodata</Link>
        </div>
        <BiodataPreview />
      </section>

      <section className="bg-night py-20 text-white">
        <div className="shell grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow !text-marigold">Share it</p>
            <h2 className="title mt-3">Ready for the family group chat.</h2>
            <p className="mt-5 text-lg text-white/75">
              One link your parents, aunties and cousins can open on any phone. Your contact details stay off it unless
              you choose to print them.
            </p>
          </div>
          <figure className="mx-auto w-full max-w-sm">
            <ul className="space-y-3">
              {CHAT.map((message) => (
                <li key={message.text} className={`flex ${message.mine ? "justify-end" : ""}`}>
                  <p className={`max-w-[80%] rounded-3xl px-5 py-3 ${message.mine ? "rounded-br-md bg-rani" : "rounded-bl-md bg-white text-ink"}`}>
                    <span className={`block text-xs font-bold ${message.mine ? "text-white/70" : "text-rani"}`}>{message.from}</span>
                    {message.text}
                  </p>
                </li>
              ))}
            </ul>
            <figcaption className="mt-4 text-center text-xs text-white/50">An imagined chat</figcaption>
          </figure>
        </div>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Events</p>
            <h2 className="title mt-3">Meet in real life.</h2>
          </div>
          <Link href="/events" className="btn btn-secondary btn-small">All events</Link>
        </div>
        <div className="mt-8">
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

      <section className="shell pb-20">
        <p className="eyebrow">Membership</p>
        <h2 className="title mt-3">Start free.</h2>
        <div className="mt-8"><Plans membershipUrl={membershipUrl()} /></div>
      </section>

      <section className="shell grid gap-10 pb-20 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <p className="eyebrow">Questions</p>
          <h2 className="title mt-3">Good to know</h2>
          <Link href="/faq" className="mt-4 inline-block font-bold text-rani underline-offset-4 hover:underline">All questions</Link>
        </div>
        <FaqList items={FAQ.slice(0, 5)} />
      </section>

      <section className="relative isolate overflow-hidden bg-night py-24 text-center text-white">
        <Image src="/photos/lights.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-30" />
        <div className="shell">
          <h2 className="title">Your next chai could be the one.</h2>
          <p className="mt-4 text-lg text-white/80">{site.tagline}</p>
          <Link href="/create" className="btn btn-marigold mt-8">Create my biodata</Link>
        </div>
      </section>
      {status === "live" && <LumaCheckout />}
    </Page>
  );
}
