import { defineConfig, devices } from "@playwright/test";

/**
 * Two servers: `next dev` with demo sign-in for the member journey, and a production
 * build (run `pnpm build` first) to prove demo sign-in is off and Google is wired up.
 * Both need the local database: `pnpm db:up && pnpm db:migrate`.
 */
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  reporter: "list",
  use: { ...devices["Desktop Chrome"], trace: "retain-on-failure" },
  projects: [
    { name: "member", testMatch: "member.spec.ts", use: { baseURL: "http://localhost:3210" } },
    { name: "production", testMatch: "production.spec.ts", use: { baseURL: "http://localhost:3211" } },
  ],
  webServer: [
    {
      command: "pnpm dev --port 3210",
      url: "http://localhost:3210/privacy",
      env: { DEV_LOGIN: "true", BETTER_AUTH_URL: "http://localhost:3210", LUMA_API_KEY: "" },
      timeout: 120_000,
    },
    {
      command: "pnpm start --port 3211",
      url: "http://localhost:3211/privacy",
      env: {
        DEV_LOGIN: "true",
        BETTER_AUTH_URL: "http://localhost:3211",
        GOOGLE_CLIENT_ID: "test-client-id.apps.googleusercontent.com",
        GOOGLE_CLIENT_SECRET: "test-secret",
        LUMA_API_KEY: "",
      },
      timeout: 60_000,
    },
  ],
});
