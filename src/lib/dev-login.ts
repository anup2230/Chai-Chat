/**
 * Demo sign-in for local work before Google credentials exist.
 * `next build` sets NODE_ENV=production, so this is always off in deployed builds.
 */
export const devLoginEnabled =
  process.env.NODE_ENV === "development" && process.env.DEV_LOGIN === "true";
