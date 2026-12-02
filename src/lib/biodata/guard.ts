import "server-only";

/**
 * Per-server-instance limits. They slow casual abuse; the Turnstile bot check is the
 * real protection, because every submission costs money and sends email.
 */
export function createLimiter(limit: number, windowMs: number, now = () => Date.now()) {
  const hits = new Map<string, number[]>();
  return {
    /** Records an attempt and says whether it is allowed. */
    take(key: string): boolean {
      const since = now() - windowMs;
      const recent = (hits.get(key) ?? []).filter((t) => t > since);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now());
      hits.set(key, recent);
      if (hits.size > 5000) hits.delete(hits.keys().next().value!);
      return true;
    },
  };
}

export async function passesBotCheck(token: string, ip: string): Promise<boolean> {
  if (!token) return false;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, remoteip: ip }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    return ((await response.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}
