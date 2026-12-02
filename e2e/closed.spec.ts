import { expect, test } from "@playwright/test";

test("a production site without credentials does not pretend to work", async ({ page, request }) => {
  await page.goto("/create");
  await expect(page.getByRole("heading", { name: "Opening soon" })).toBeVisible();
  const post = await request.post("/api/biodata", { multipart: { answers: "{}" } });
  expect(post.status()).toBe(503);
  expect((await request.get("/api/demo-doc/00000000-0000-0000-0000-000000000000")).status()).toBe(404);
  await page.route("https://luma.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "stub" }));
  await page.goto("/events");
  await expect(page.getByTitle("ChaiChat event calendar on Luma")).toHaveAttribute(
    "src",
    "https://luma.com/embed/calendar/cal-rB7kpEtCBIuoU1H/events",
  );
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(["Mix & Mingle", "Soul Sangum", "Garland Gala"]);
  await expect(page.getByText("$100", { exact: true })).toBeVisible();
  await expect(page.getByText("Ages 21–35")).toBeVisible();
  await page.goto("/membership");
  await expect(page.getByText("Membership opens soon")).toBeVisible();
});
