import type { CSSProperties } from "react";

/**
 * Marigold and rose petals drifting down behind a section. Pure CSS, so it
 * costs no JavaScript; hidden for people who prefer reduced motion.
 * Place inside a `relative isolate overflow-hidden` parent.
 */

const COLORS = ["var(--color-marigold)", "var(--color-rani)", "#e8a39a", "#f0c36a"];

// Fixed values (not random) so the server and browser render the same thing.
const PETALS = [
  { left: 4, size: 18, fall: 13, delay: -2, sway: 3.2 },
  { left: 11, size: 13, fall: 17, delay: -9, sway: 4.1 },
  { left: 19, size: 21, fall: 15, delay: -5, sway: 3.6 },
  { left: 27, size: 12, fall: 19, delay: -13, sway: 4.6 },
  { left: 35, size: 16, fall: 14, delay: -1, sway: 3.0 },
  { left: 43, size: 20, fall: 18, delay: -11, sway: 3.9 },
  { left: 51, size: 13, fall: 16, delay: -6, sway: 4.4 },
  { left: 58, size: 17, fall: 12, delay: -3, sway: 3.3 },
  { left: 66, size: 22, fall: 20, delay: -15, sway: 4.8 },
  { left: 73, size: 14, fall: 15, delay: -8, sway: 3.5 },
  { left: 80, size: 18, fall: 17, delay: -4, sway: 4.0 },
  { left: 87, size: 12, fall: 13, delay: -10, sway: 3.1 },
  { left: 93, size: 20, fall: 19, delay: -7, sway: 4.3 },
  { left: 98, size: 14, fall: 16, delay: -12, sway: 3.7 },
];

export function FallingPetals({ count = PETALS.length, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`petals pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`} aria-hidden="true">
      {PETALS.slice(0, count).map((petal, i) => (
        <span
          key={petal.left}
          className="petal-column"
          style={
            {
              left: `${petal.left}%`,
              "--petal-size": `${petal.size}px`,
              "--petal-fall": `${petal.fall}s`,
              "--petal-delay": `${petal.delay}s`,
              "--petal-sway": `${petal.sway}s`,
            } as CSSProperties
          }
        >
          <span className="petal-fall">
            <svg viewBox="0 0 20 24" className="petal" fill={COLORS[i % COLORS.length]}>
              <path d="M10 0C17 6 19 15 10 24C1 15 3 6 10 0Z" />
              <path d="M10 4V19" stroke="rgb(0 0 0 / 0.12)" strokeWidth="1" fill="none" />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}
