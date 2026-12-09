import Image from "next/image";

const FACTS = [
  ["Age", "30"],
  ["Height", "5′ 5″"],
  ["Lives in", "Austin, Texas"],
  ["Work", "Data scientist"],
  ["Mother tongue", "Hindi"],
  ["Diet", "Vegetarian"],
];

/** A picture of the document ChaiChat creates, filled with an invented person. */
export function BiodataPreview() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <span className="absolute -top-3 left-1/2 z-10 h-7 w-28 -translate-x-1/2 rotate-[-4deg] rounded-sm bg-marigold/70" aria-hidden="true" />
      <div className="card -rotate-2 !p-8 sm:!p-10">
        <p className="text-center text-rani" lang="sa">॥ श्री गणेशाय नमः ॥</p>
        <Image
          src="/photos/marigold.jpg"
          alt=""
          width={112}
          height={112}
          className="mx-auto mt-4 size-28 rounded-full object-cover"
        />
        <p className="mt-4 text-center font-display text-3xl font-extrabold text-rani">Ananya Sharma</p>
        <p className="text-center text-sm text-muted">Data scientist · Austin</p>
        <p className="mt-6 border-b-2 border-dashed border-blush pb-1 text-sm font-extrabold text-rani">About me</p>
        <p className="mt-2 text-sm leading-relaxed">
          I&rsquo;m happiest on a long trail or in a noisy kitchen. I work with data by day, learn Kathak on weekends,
          and call home more than I admit.
        </p>
        <p className="mt-5 border-b-2 border-dashed border-blush pb-1 text-sm font-extrabold text-rani">Looking for</p>
        <p className="mt-2 text-sm leading-relaxed">Someone kind and curious who treats a marriage as a team.</p>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm">
          {FACTS.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <figcaption className="mt-4 text-center text-xs text-muted">Sample with invented details</figcaption>
    </figure>
  );
}
