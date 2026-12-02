import { mkdirSync } from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

/**
 * Three servers, none of which contacts a real service:
 *  demo   `next dev` without credentials
 *  closed a production build without credentials
 *  live   a production build with fake credentials and stand-in services
 * Run `pnpm build` first.
 */
const logs = path.resolve("test-results-live");
mkdirSync(logs, { recursive: true });

const blank = Object.fromEntries(
  [
    "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN",
    "GOOGLE_DRIVE_FOLDER_ID", "LUMA_API_KEY", "LUMA_CALENDAR_URL", "LUMA_MEMBERSHIP_URL",
    "TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY",
  ].map((name) => [name, ""]),
);

const server = (command: string, port: number, env: Record<string, string>) => ({
  command: `${command} --port ${port}`,
  url: `http://localhost:${port}/faq`,
  env: { ...blank, ...env },
  timeout: 120_000,
});

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  reporter: "list",
  use: { ...devices["Desktop Chrome"], trace: "retain-on-failure" },
  projects: ["demo", "closed", "live"].map((name, i) => ({
    name,
    testMatch: `${name}.spec.ts`,
    use: { baseURL: `http://localhost:${3210 + i}` },
  })),
  webServer: [
    server("pnpm dev", 3210, {}),
    server("pnpm start", 3211, {}),
    server("pnpm start", 3212, {
      ANTHROPIC_API_KEY: "fake",
      ANTHROPIC_BASE_URL: "https://api.anthropic.com",
      GOOGLE_CLIENT_ID: "fake",
      GOOGLE_CLIENT_SECRET: "fake",
      GOOGLE_REFRESH_TOKEN: "fake",
      LUMA_API_KEY: "fake",
      LUMA_MEMBERSHIP_URL: "https://luma.com/fake-membership",
      // Cloudflare's published always-pass test keys.
      TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
      TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
      FAKE_LOG_DIR: logs,
      NODE_OPTIONS: `--require ${JSON.stringify(path.resolve("e2e/fake-services.cjs"))}`,
    }),
  ],
});
