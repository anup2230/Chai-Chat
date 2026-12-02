import { expect, test } from "@playwright/test";
import { completeForm, shot, watchErrors } from "./helpers";

test("pages render on desktop and phone without errors", async ({ page }) => {
  const errors = watchErrors(page);
  await page.route("https://luma.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "stub" }));
  for (const [path, name] of [["/", "home"], ["/events", "events"], ["/membership", "membership"], ["/faq", "faq"], ["/privacy", "privacy"], ["/terms", "terms"], ["/create", "create"]]) {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await shot(page, name);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [path, name] of [["/", "home-phone"], ["/events", "events-phone"], ["/membership", "membership-phone"], ["/create", "create-phone"]]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360);
    await shot(page, name);
  }
  // The logo and the main button share the first row, even on a narrow phone.
  await page.goto("/");
  const header = page.locator("header");
  const logo = (await header.getByRole("link", { name: "ChaiChat" }).boundingBox())!;
  const button = (await header.getByRole("link", { name: "Create my biodata" }).boundingBox())!;
  expect(button.y).toBeLessThan(logo.y + logo.height);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Fill out your details, we’ll create your biodata, and invite you to events.",
  );
  expect(errors).toEqual([]);
});

test("demo mode produces a downloadable biodata", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/create");
  await expect(page.getByRole("note")).toContainText("Demo mode");
  await completeForm(page, "meera@example.com");
  await page.getByRole("button", { name: "Create my biodata" }).click();
  await expect(page.getByRole("heading", { name: "You’re in, Meera." })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download demo biodata" }).click();
  expect((await download).suggestedFilename()).toBe("biodata-demo.docx");
  await shot(page, "demo-success");
  expect(errors).toEqual([]);
});
