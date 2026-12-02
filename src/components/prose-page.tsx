import { Page } from "./page";

export function ProsePage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: readonly (readonly [string, React.ReactNode])[];
}) {
  return (
    <Page>
      <div className="shell max-w-3xl py-14">
        <h1 className="title">{title}</h1>
        <p className="mt-4 text-lg text-muted">{intro}</p>
        {sections.map(([heading, body]) => (
          <section key={heading} className="mt-9">
            <h2 className="text-2xl font-extrabold">{heading}</h2>
            <div className="mt-2 space-y-3 leading-relaxed text-muted">{body}</div>
          </section>
        ))}
      </div>
    </Page>
  );
}
