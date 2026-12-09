/** Two interlinked rings: the ChaiChat mark. */
export function Rings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} aria-hidden="true" fill="none" strokeWidth="3.4">
      <circle cx="14" cy="14" r="11" stroke="var(--color-rani)" />
      <circle cx="26" cy="14" r="11" stroke="var(--color-marigold)" />
    </svg>
  );
}

/** A couple clinking glasses of chai, their steam rising into a heart. */
export function CoupleChai({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 340"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="var(--color-ink)"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M60 210C40 140 90 60 180 52C270 44 360 90 352 180C346 260 280 312 196 312C110 312 74 270 60 210Z" fill="var(--color-butter)" stroke="none" />
      <path d="M54 168l4 10l10 4l-10 4l-4 10l-4-10l-10-4l10-4z" fill="var(--color-rani)" stroke="none" />
      <path d="M336 76l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z" fill="var(--color-peacock)" stroke="none" />
      <path d="M70 350C70 268 96 236 146 236C186 236 204 262 206 300L206 350Z" fill="#ffb7a5" />
      <path d="M120 236C126 252 156 254 166 238" fill="none" />
      <path d="M132 214L134 238M156 214L154 238" />
      <g transform="translate(-16 0)">
        <circle cx="98" cy="92" r="20" fill="var(--color-ink)" />
        <circle cx="144" cy="160" r="50" fill="#c98b62" />
        <path d="M96 172C84 120 112 96 150 104C176 108 194 128 192 150C170 150 150 136 142 118C138 140 120 156 96 172Z" fill="var(--color-ink)" />
        <path d="M152 168q7 6 14 0" />
        <circle cx="172" cy="182" r="7" fill="var(--color-rani)" fillOpacity="0.45" stroke="none" />
        <path d="M160 190q8 6 16 0" />
        <circle cx="168" cy="140" r="3" fill="var(--color-rani)" stroke="none" />
        <circle cx="114" cy="190" r="4" fill="var(--color-marigold)" strokeWidth="2" />
      </g>
      <path d="M330 350C330 268 304 236 254 236C214 236 196 262 194 300L194 350Z" fill="#9fd8c0" />
      <path d="M280 236C274 252 244 254 234 238" fill="none" />
      <path d="M268 214L266 238M244 214L246 238" />
      <g transform="translate(16 0)">
        <circle cx="256" cy="160" r="50" fill="#a96c48" />
        <path d="M208 146C204 112 230 96 260 100C292 104 310 126 306 156C300 140 290 132 280 128C262 136 236 138 208 146Z" fill="var(--color-ink)" />
        <path d="M306 160c8 0 10 16 0 18" fill="#a96c48" />
        <path d="M234 168q7 6 14 0" />
        <circle cx="228" cy="182" r="7" fill="var(--color-rani)" fillOpacity="0.45" stroke="none" />
        <path d="M224 190q8 6 16 0" />
      </g>
      <path d="M182 190C176 176 190 168 184 154C180 144 190 138 194 128" stroke="var(--color-rani)" strokeWidth="2.5" strokeOpacity="0.8" />
      <path d="M218 190C224 176 210 168 216 154C220 144 210 138 206 128" stroke="var(--color-rani)" strokeWidth="2.5" strokeOpacity="0.8" />
      <path d="M200 114C200 114 184 103 184 93C184 85 195 82 200 90C205 82 216 85 216 93C216 103 200 114 200 114Z" fill="var(--color-rani)" stroke="none" />
      <path d="M168 196H196L192 232H172Z" fill="var(--color-paper)" />
      <path d="M170 210H194L192 232H172Z" fill="#d98e4f" stroke="none" />
      <path d="M168 196H196L192 232H172Z" />
      <path d="M204 196H232L228 232H208Z" fill="var(--color-paper)" />
      <path d="M206 210H230L228 232H208Z" fill="#d98e4f" stroke="none" />
      <path d="M204 196H232L228 232H208Z" />
      <path d="M150 250C152 228 160 222 172 224" fill="#c98b62" />
      <path d="M164 218c-8 2 -10 16 0 18h8" fill="#c98b62" />
      <path d="M236 218c8 2 10 16 0 18h-8" fill="#a96c48" />
      <path d="M198 192l2 -6M200 196l6 -4M196 196l-6 -4" stroke="var(--color-rani)" strokeWidth="2" />
    </svg>
  );
}

/** A four-point sparkle for decoration. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 0l3 9l9 3l-9 3l-3 9l-3-9l-9-3l9-3z" />
    </svg>
  );
}

/** A soft wave that joins two sections; its fill is the colour of the section below. */
export function Wave({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className={className} aria-hidden="true" fill="currentColor">
      <path d="M0 48V24C120 4 240 4 360 20S600 44 720 28 960 0 1080 12 1320 40 1440 24V48Z" />
    </svg>
  );
}
