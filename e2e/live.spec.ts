import { existsSync, readFileSync, rmSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { completeForm, shot, watchErrors } from "./helpers";

const LOG = "test-results-live/calls.jsonl";
const calls = () =>
  existsSync(LOG)
    ? readFileSync(LOG, "utf8").trim().split("\n").map((line) => JSON.parse(line) as { method: string; url: string; body?: string })
    : [];

test.beforeAll(() => rmSync(LOG, { force: true }));

test("a submission becomes a shared Google Doc and an invite-list contact", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/create");
  await completeForm(page, "meera@example.com");
  await page.waitForFunction(
    () => document.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]')?.value,
  );
  await shot(page, "form-send");
  await page.getByRole("button", { name: "Create my biodata" }).click();

  await expect(page.getByRole("heading", { name: "You’re in, Meera." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open my biodata" })).toHaveAttribute("href", "https://docs.google.com/document/d/fake-doc/edit");
  await expect(page.getByText("meera@example.com and mum@example.com")).toBeVisible();
  await expect(page.getByText("You're on our invite list.")).toBeVisible();
  await shot(page, "success");

  // The photo added before the mid-form refresh made it into the document.
  expect(readFileSync("test-results-live/uploaded-1.docx").includes("word/media/")).toBe(true);

  const hosts = calls().map((c) => new URL(c.url).hostname);
  for (const host of ["challenges.cloudflare.com", "api.anthropic.com", "www.googleapis.com", "public-api.luma.com"]) {
    expect(hosts).toContain(host);
  }
  const writer = calls().find((c) => c.url.includes("anthropic"))!.body!;
  expect(writer).not.toMatch(/Iyer|meera@|555-0142|1995-07-21/);
  expect(errors).toEqual([]);
});

test("the API enforces validation, origin and rate limits", async ({ request }) => {
  const send = (answers: object, headers: Record<string, string> = {}) =>
    request.post("/api/biodata", {
      headers,
      multipart: { answers: JSON.stringify(answers), "cf-turnstile-response": "token" },
    });
  const answers = {
    fillingAs: "Me", firstName: "A", lastName: "B", gender: "Man", dateOfBirth: "1990-01-01", heightInches: "70",
    city: "Austin", region: "Texas", religion: "Hindu", motherTongue: "Hindi", education: "BS", occupation: "Chef",
    diet: "Vegan", sunday: "a", describe: "b", lookingFor: "c", email: "limit@example.com", consentAge: "yes", consentData: "yes",
  };
  expect((await send({ ...answers, consentData: "" })).status()).toBe(422);
  expect((await send(answers, { origin: "https://elsewhere.example" })).status()).toBe(403);
  expect((await send(answers, { origin: "null" })).status()).toBe(403);
  expect((await request.post("/api/biodata", { multipart: { answers: JSON.stringify(answers) } })).status()).toBe(403);
  const statuses = [];
  for (let i = 0; i < 4; i++) statuses.push((await send(answers)).status());
  expect(statuses).toEqual([200, 200, 200, 429]);
});

test("live events show Luma checkout without private details", async ({ page }) => {
  // Only Luma's own button script is loaded for real; its checkout frame is stubbed.
  await page.route("https://luma.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "stub" }));
  await page.goto("/events", { waitUntil: "networkidle" });
  const dated = page.getByRole("region", { name: "Dated events" });
  await expect(dated.getByRole("heading", { level: 3 })).toHaveText(["Chai night", "Virtual mixer"]);
  await expect(page.getByRole("heading", { name: "The lineup" })).toBeVisible();
  expect(await page.content()).not.toContain("SECRET");
  await expect(page.getByText("Ages 26–34")).toBeVisible();
  await expect(page.getByText("Members only")).toBeVisible();
  await shot(page, "events-live");
  await page.getByRole("link", { name: "Get a ticket" }).click();
  await expect(page.locator(".luma-checkout--overlay iframe")).toHaveAttribute("src", /embed\/event\/evt-live1/);

  await page.goto("/events?where=Plano");
  await expect(dated.getByRole("heading", { level: 3 })).toHaveText(["Chai night"]);
  await page.getByRole("link", { name: "past", exact: true }).click();
  await expect(dated.getByRole("heading", { level: 3 })).toHaveText(["Past mixer"]);
  await page.goto("/membership");
  await expect(page.getByRole("link", { name: "Become a member" })).toHaveAttribute("href", "https://luma.com/fake-membership");
});
