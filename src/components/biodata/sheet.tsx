/* eslint-disable @next/next/no-img-element -- private photos are served by an authorised route */
import { Divider } from "@/components/motifs";
import { buildContact, buildSections, type Row, type Section } from "@/lib/biodata/format";
import { ACCENTS, INVOCATIONS, type AccentKey, type InvocationKey, type TemplateKey } from "@/lib/biodata/options";
import type { BiodataData } from "@/lib/biodata/schema";

type SheetProps = {
  data: BiodataData;
  template: TemplateKey;
  accent: AccentKey;
  photoSrc?: string | null;
};

type LayoutProps = {
  name: string;
  headline: string;
  invocation: string;
  sections: Section[];
  contact: Row[];
  data: BiodataData;
  photoSrc?: string | null;
};

const accentText = "text-(--accent)";

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="grid grid-cols-[minmax(6.5em,max-content)_1fr] gap-x-[1em] gap-y-[0.35em]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="opacity-60">{label}</dt>
          <dd className="min-w-0 break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Block({ title, heading, children }: { title: string; heading: string; children: React.ReactNode }) {
  return (
    <section className="sheet-block">
      <h3 className={heading}>{title}</h3>
      {children}
    </section>
  );
}

/** A section's rows, plus the free-text family note under Family. */
function SectionBody({ section, data }: { section: Section; data: BiodataData }) {
  return (
    <>
      <Rows rows={section.rows} />
      {section.title === "Family" && data.aboutFamily && (
        <p className="mt-[0.7em] whitespace-pre-line leading-relaxed">{data.aboutFamily}</p>
      )}
    </>
  );
}

function Words({ data, heading }: { data: BiodataData; heading: string }) {
  return (
    <>
      {(data.about || data.hobbies) && (
        <Block title="About me" heading={heading}>
          {data.about && <p className="whitespace-pre-line leading-relaxed">{data.about}</p>}
          {data.hobbies && (
            <p className="mt-[0.7em]">
              <span className="opacity-60">Interests: </span>
              <span className="font-medium">{data.hobbies}</span>
            </p>
          )}
        </Block>
      )}
      {data.partnerPreferences && (
        <Block title="Looking for" heading={heading}>
          <p className="whitespace-pre-line leading-relaxed">{data.partnerPreferences}</p>
        </Block>
      )}
    </>
  );
}

function Photo({ src, name, className }: { src?: string | null; name: string; className: string }) {
  return src ? <img src={src} alt={`Photo of ${name}`} className={`object-cover ${className}`} /> : null;
}

function Heritage({ name, headline, invocation, sections, contact, data, photoSrc }: LayoutProps) {
  const heading = `mb-[0.6em] font-display text-[1.15em] font-semibold ${accentText} border-b border-(--accent)/25 pb-[0.25em]`;
  return (
    <div className="m-[0.8em] border-2 border-(--accent) p-[0.35em] [box-decoration-break:clone]">
      <div className="border border-(--accent)/50 px-[1.6em] py-[1.4em] [box-decoration-break:clone]">
        <header className="text-center">
          {invocation && <p className={`font-deva text-[1.25em] ${accentText}`} lang="sa">{invocation}</p>}
          <Divider className={`mx-auto mt-[0.6em] h-[0.9em] w-[9em] ${accentText}`} />
          <Photo src={photoSrc} name={name} className="mx-auto mt-[0.9em] h-[11em] w-[9em] rounded-t-full border-4 border-(--accent)/20" />
          <h2 className={`mt-[0.5em] text-[2.1em] font-semibold leading-tight ${accentText}`}>{name}</h2>
          {headline && <p className="mt-[0.2em] opacity-70">{headline}</p>}
        </header>
        <div className="mt-[1.2em] grid gap-[1.1em] @xl:grid-cols-2 @xl:gap-x-[2em]">
          {sections.map((s) => (
            <Block key={s.title} title={s.title} heading={heading}>
              <SectionBody section={s} data={data} />
            </Block>
          ))}
        </div>
        <div className="mt-[1.1em] grid gap-[1.1em]">
          <Words data={data} heading={heading} />
        </div>
        {contact.length > 0 && (
          <div className="sheet-block mt-[1.1em] rounded-[0.8em] bg-(--tint) px-[1em] py-[0.8em] text-center">
            <h3 className={`mb-[0.3em] font-display text-[1.15em] font-semibold ${accentText}`}>Contact</h3>
            <dl className="flex flex-wrap justify-center gap-x-[2em] gap-y-[0.35em]">
              {contact.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="sr-only">{label}</dt>
                  <dd className="break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}

function Modern({ name, headline, invocation, sections, contact, data, photoSrc }: LayoutProps) {
  const heading = `mb-[0.6em] text-[0.85em] font-semibold uppercase tracking-[0.18em] ${accentText} font-sans`;
  return (
    <div className="grid @xl:grid-cols-[15em_1fr]">
      <aside className="bg-(--tint) p-[1.5em]">
        {invocation && <p className={`mb-[1em] text-center font-deva text-[1.1em] ${accentText}`} lang="sa">{invocation}</p>}
        <Photo src={photoSrc} name={name} className="mx-auto aspect-4/5 w-full max-w-[14em] rounded-[1em]" />
        {contact.length > 0 && (
          <div className="sheet-block mt-[1.4em]">
            <h3 className={heading}>Contact</h3>
            <ul className="space-y-[0.5em]">
              {contact.map(([label, value]) => (
                <li key={label}>
                  <span className="block text-[0.85em] opacity-60">{label}</span>
                  <span className="break-words font-medium">{value}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.hobbies && (
          <div className="sheet-block mt-[1.4em]">
            <h3 className={heading}>Interests</h3>
            <p>{data.hobbies}</p>
          </div>
        )}
      </aside>
      <div className="space-y-[1.4em] p-[1.8em]">
        <header>
          <h2 className={`text-[2.4em] font-semibold leading-[1.05] ${accentText}`}>{name}</h2>
          {headline && <p className="mt-[0.4em] opacity-70">{headline}</p>}
        </header>
        <Words data={{ ...data, hobbies: undefined }} heading={heading} />
        {sections.map((s) => (
          <Block key={s.title} title={s.title} heading={heading}>
            <SectionBody section={s} data={data} />
          </Block>
        ))}
      </div>
    </div>
  );
}

function Minimal({ name, headline, invocation, sections, contact, data, photoSrc }: LayoutProps) {
  const heading = `mb-[0.5em] font-display text-[1.05em] italic ${accentText}`;
  return (
    <div className="p-[2.2em]">
      {invocation && <p className="mb-[1.2em] font-deva opacity-70" lang="sa">{invocation}</p>}
      <header className="flex items-start justify-between gap-[1.5em] border-b-2 border-(--accent) pb-[1.2em]">
        <div>
          <h2 className="text-[2.2em] font-medium leading-tight">{name}</h2>
          {headline && <p className="mt-[0.3em] opacity-70">{headline}</p>}
        </div>
        <Photo src={photoSrc} name={name} className="h-[8.5em] w-[7em] shrink-0 rounded-[0.4em]" />
      </header>
      <div className="mt-[1.4em] space-y-[1.4em]">
        <Words data={data} heading={heading} />
        <div className="grid gap-[1.4em] @xl:grid-cols-2 @xl:gap-x-[2em]">
          {sections.map((s) => (
            <Block key={s.title} title={s.title} heading={heading}>
              <SectionBody section={s} data={data} />
            </Block>
          ))}
          {contact.length > 0 && (
            <Block title="Contact" heading={heading}>
              <Rows rows={contact} />
            </Block>
          )}
        </div>
      </div>
    </div>
  );
}

const LAYOUTS = { heritage: Heritage, modern: Modern, minimal: Minimal };

/** The biodata exactly as it is previewed, shared and printed. */
export function BiodataSheet({ data, template, accent, photoSrc }: SheetProps) {
  const Layout = LAYOUTS[template];
  const invocation = INVOCATIONS[(data.invocation ?? "none") as InvocationKey]?.text ?? "";
  const colors = ACCENTS[accent];
  return (
    <article
      className="sheet @container overflow-hidden bg-white text-[14px] text-ink shadow-lift"
      style={{ "--accent": colors.color, "--tint": colors.tint } as React.CSSProperties}
    >
      <Layout
        name={data.fullName ?? "Your name"}
        headline={[data.occupation, data.city].filter(Boolean).join(" · ")}
        invocation={invocation}
        sections={buildSections(data)}
        contact={buildContact(data)}
        data={data}
        photoSrc={photoSrc}
      />
    </article>
  );
}
