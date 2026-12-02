import "server-only";

type Env = Record<string, string | undefined>;

export type Mode =
  /** Every integration is configured. */
  | "live"
  /** Local development without credentials: template prose and a downloadable file. */
  | "demo"
  /** A production deployment that is missing credentials: the form is not offered. */
  | "closed";

const REQUIRED = [
  "ANTHROPIC_API_KEY",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REFRESH_TOKEN",
  "LUMA_API_KEY",
] as const;

export function missingSettings(env: Env = process.env): string[] {
  return REQUIRED.filter((name) => !env[name]);
}

export function getMode(env: Env = process.env): Mode {
  if (missingSettings(env).length === 0) return "live";
  return env.NODE_ENV === "production" ? "closed" : "demo";
}

/** The bot check is on when both Cloudflare Turnstile keys are present. */
export function turnstileSiteKey(env: Env = process.env): string | null {
  return env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY ? env.TURNSTILE_SITE_KEY : null;
}
