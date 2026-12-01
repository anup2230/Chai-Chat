import { deflateSync, crc32 } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";

const shots = process.env.SCREENSHOT_DIR;

async function shot(page: Page, name: string) {
  // `caret: "initial"` stops Playwright injecting styles that trip React's hydration check.
  if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true, caret: "initial" });
}

/** A small solid-colour PNG, so the test needs no image fixture. */
function png(width: number, height: number) {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, Buffer.from([196, 150, 120]))]);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(Array.from({ length: height }, () => row)))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

async function fill(page: Page, answers: Record<string, string>) {
  for (const [name, value] of Object.entries(answers)) {
    const field = page.locator(`#field-${name}`);
    if ((await field.evaluate((el) => el.tagName)) === "SELECT") await field.selectOption(value);
    else await field.fill(value);
  }
}

const next = (page: Page) => page.getByRole("button", { name: "Save and continue" }).click();
const step = (page: Page, title: string) => expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();

async function signIn(page: Page) {
  await page.goto("/sign-in?next=/dashboard");
  await page.getByRole("button", { name: /demo sign in/i }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

async function deleteAccount(page: Page) {
  await page.goto("/dashboard?delete=confirm");
  await page.locator("#confirm").fill("DELETE");
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(page.getByText("Your account and biodata were deleted.")).toBeVisible();
}

test("public pages render without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  for (const [path, name] of [["/", "home"], ["/events", "events"], ["/sign-in", "sign-in"], ["/privacy", "privacy"]]) {
    await page.goto(path, { waitUntil: "networkidle" });
    await shot(page, name);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, name] of [["/", "home-mobile"], ["/events", "events-mobile"]]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await shot(page, name);
  }
  expect(errors).toEqual([]);
});

test("a member builds, styles, shares and deletes a biodata", async ({ page, browser }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await signIn(page);
  await deleteAccount(page); // start from a clean account
  await signIn(page);
  await shot(page, "dashboard-empty");

  await page.getByRole("link", { name: "Create biodata" }).click();
  await step(page, "The basics");

  // Unsaved answers are not silently lost by following a link.
  await page.locator("#field-birthPlace").fill("Madurai");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("link", { name: "Events", exact: true }).first().click();
  await expect(page).toHaveURL(/\/biodata\/edit/);

  await page.locator('input[type="file"]').setInputFiles({ name: "me.png", mimeType: "image/png", buffer: png(600, 800) });
  await expect(page.getByAltText("Your biodata photo")).toBeVisible();
  await fill(page, {
    fullName: "Meera Iyer", gender: "Woman", dateOfBirth: "1995-07-21", birthTime: "06:30",
    birthPlace: "Chennai, India", heightInches: "64", maritalStatus: "Never married",
    city: "Dallas, TX", country: "United States", residency: "H-1B",
  });
  await next(page);

  await step(page, "Faith and roots");
  await fill(page, { religion: "Hindu", motherTongue: "Tamil", languages: "English, Hindi", gotra: "Bharadwaja", nakshatra: "Rohini" });
  await page.getByText("Ganesh vandana").click();
  await next(page);

  await step(page, "Education and work");
  await fill(page, { education: "MS in Computer Science", college: "UT Dallas", occupation: "Software engineer", employer: "A health-tech company" });
  await next(page);

  await step(page, "Family");
  await fill(page, {
    fatherName: "R. Iyer", fatherOccupation: "Retired bank manager", motherName: "L. Iyer", motherOccupation: "Music teacher",
    siblings: "One elder sister, married", familyType: "Nuclear", familyValues: "Moderate", nativePlace: "Thanjavur, Tamil Nadu",
    aboutFamily: "A close family that loves music and long Sunday lunches.",
  });
  await next(page);

  await step(page, "In your words");
  await fill(page, {
    about: "I write software for a living and sing on weekends. I like early mornings, good filter coffee and honest conversations.",
    partnerPreferences: "Someone warm and grounded who values family and has a life they enjoy.",
    diet: "Vegetarian", hobbies: "Carnatic music, hiking, baking",
  });
  await next(page);

  await step(page, "Contact");
  await fill(page, { contactName: "L. Iyer", contactRelation: "Mother", contactPhone: "12", contactEmail: "family@example.com" });
  await shot(page, "builder");
  await page.getByRole("button", { name: "Save and preview" }).click();
  await expect(page.getByText("Enter a valid phone number.")).toBeVisible();
  await fill(page, { contactPhone: "+1 (214) 555-0142" });
  await page.getByRole("button", { name: "Save and preview" }).click();

  await expect(page).toHaveURL(/\/biodata$/);
  const sheet = page.locator("article.sheet");
  await expect(sheet.getByRole("heading", { name: "Meera Iyer" })).toBeVisible();
  await expect(sheet).toContainText("+1 (214) 555-0142");
  await expect(sheet).toContainText("॥ श्री गणेशाय नमः ॥");
  await expect(sheet.locator("img")).toHaveJSProperty("complete", true);
  await expect(page).toHaveTitle("Meera Iyer - Biodata");

  for (const [label, accent] of [["Modern", "Peacock teal"], ["Minimal", "Indigo"], ["Heritage", "Sindoor maroon"]]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.getByRole("button", { name: label, exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: accent }).click();
    await expect(page.getByRole("button", { name: accent })).toHaveAttribute("aria-pressed", "true");
    await shot(page, `biodata-${label.toLowerCase()}`);
    // A typical biodata prints on a single page, on both common paper sizes.
    for (const format of ["Letter", "A4"] as const) {
      const pdf = await page.pdf({
        path: shots ? `${shots}/${label.toLowerCase()}-${format}.pdf` : undefined,
        format,
        printBackground: true,
      });
      const pages = pdf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g)?.length;
      expect(pages, `${label} on ${format}`).toBe(1);
    }
  }

  // Answers survive a reload.
  await page.goto("/biodata/edit?step=faith");
  await expect(page.locator("#field-gotra")).toHaveValue("Bharadwaja");

  // Sharing hides contact details until the member turns them on.
  await page.goto("/biodata");
  await page.getByRole("button", { name: "Create share link" }).click();
  const url = await page.locator("#share-url").inputValue();
  expect(url).toMatch(/\/b\/[A-Za-z0-9_-]{32}$/);

  const guest = await (await browser.newContext()).newPage();
  const response = await guest.goto(url);
  expect(response!.headers()["x-robots-tag"]).toContain("noindex");
  expect(response!.headers()["referrer-policy"]).toBe("no-referrer");
  await expect(guest.getByRole("heading", { name: "Meera Iyer" })).toBeVisible();
  const html = await guest.content();
  expect(html).not.toContain("555-0142");
  expect(html).not.toContain("family@example.com");
  const photo = await guest.locator("article img").getAttribute("src");
  expect((await guest.request.get(photo!)).status()).toBe(200);
  expect((await guest.request.get("/api/photo")).status()).toBe(404);
  await guest.setViewportSize({ width: 390, height: 844 });
  expect(await guest.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await shot(guest, "shared-mobile");

  await page.getByRole("button", { name: "Show contact details" }).click();
  await expect(page.getByRole("button", { name: "Hide contact details" })).toBeVisible();
  await guest.reload();
  await expect(guest.locator("article.sheet")).toContainText("555-0142");

  await page.getByRole("button", { name: "Turn off link" }).click();
  await expect(page.getByRole("button", { name: "Create share link" })).toBeVisible();
  await guest.reload();
  await expect(guest.getByRole("heading", { name: "This page isn’t available" })).toBeVisible();
  expect((await guest.request.get(photo!)).status()).toBe(404);

  await page.goto("/dashboard", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Your biodata is ready" })).toBeVisible();
  await shot(page, "dashboard");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/biodata/edit", { waitUntil: "networkidle" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await shot(page, "builder-mobile");

  await deleteAccount(page);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in/);
  expect(errors).toEqual([]);
});
