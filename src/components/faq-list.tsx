export function FaqList({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <div className="space-y-3">
      {items.map(([question, answer]) => (
        <details key={question} className="group rounded-2xl bg-paper px-6 py-4 shadow-lift">
          <summary className="flex cursor-pointer list-none justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
            {question}
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blush text-lg leading-none text-rani-dark transition group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="mt-2 text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
