/** Two interlinked rings: the ChaiChat mark. */
export function Rings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} aria-hidden="true" fill="none" strokeWidth="3.4">
      <circle cx="14" cy="14" r="11" stroke="var(--color-rani)" />
      <circle cx="26" cy="14" r="11" stroke="var(--color-marigold)" />
    </svg>
  );
}
