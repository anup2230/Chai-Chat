/** Two interlinked rings: the wordmark symbol. */
export function Rings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4">
      <circle cx="14" cy="14" r="11" />
      <circle cx="26" cy="14" r="11" />
    </svg>
  );
}

/** Rotationally repeated petals, drawn once and reused as a quiet backdrop. */
export function Mandala({ className }: { className?: string }) {
  const ring = (count: number, path: string) =>
    Array.from({ length: count }, (_, i) => (
      <path key={`${count}-${i}`} d={path} transform={`rotate(${(360 / count) * i} 200 200)`} />
    ));
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="200" cy="200" r="38" />
      <circle cx="200" cy="200" r="46" />
      {ring(12, "M200 154 C 218 132 216 112 200 94 C 184 112 182 132 200 154 Z")}
      <circle cx="200" cy="200" r="108" />
      {ring(24, "M200 92 C 212 76 212 62 200 46 C 188 62 188 76 200 92 Z")}
      <circle cx="200" cy="200" r="156" />
      {ring(48, "M190 44 Q 200 18 210 44")}
      {ring(48, "M200 14 v-8")}
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 12" className={className} aria-hidden="true" fill="currentColor">
      <path d="M0 5.6h46v.8H0zM74 5.6h46v.8H74z" />
      <path d="M60 0l6 6-6 6-6-6z" />
      <circle cx="50" cy="6" r="1.6" />
      <circle cx="70" cy="6" r="1.6" />
    </svg>
  );
}
