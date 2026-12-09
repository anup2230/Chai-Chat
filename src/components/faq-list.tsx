export function FaqList({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <div className="border-t border-line">
      {items.map(([question, answer]) => (
        <details key={question} className="group border-b border-line py-5">
          <summary className="flex cursor-pointer list-none justify-between gap-4 text-lg [&::-webkit-details-marker]:hidden">
            {question}
            <span className="text-xl leading-7 font-light text-muted transition group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="mt-2 text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
