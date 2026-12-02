import { expect, type Page } from "@playwright/test";

export const shots = process.env.SCREENSHOT_DIR;

export async function shot(page: Page, name: string) {
  if (!shots) return;
  // A full-page screenshot does not scroll, so ask for lazy images up front.
  await page.evaluate(() => [...document.images].forEach((image) => (image.loading = "eager")));
  // Waiting for the network to go idle never ends on pages with the bot check.
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  // `caret: "initial"` stops Playwright injecting styles that trip React's hydration check.
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true, caret: "initial" });
}

export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

/** A photo made in the browser, so the tests need no image fixture. */
export async function addPhoto(page: Page) {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 800;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#d9a07b";
    context.fillRect(0, 0, 600, 800);
    return canvas.toDataURL("image/png");
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "me.png",
    mimeType: "image/png",
    buffer: Buffer.from(dataUrl.split(",")[1], "base64"),
  });
  await expect(page.getByAltText("Your chosen photo")).toBeVisible();
}

async function fill(page: Page, answers: Record<string, string>) {
  for (const [name, value] of Object.entries(answers)) {
    const field = page.locator(`#field-${name}`);
    if ((await field.evaluate((el) => el.tagName)) === "SELECT") await field.selectOption(value);
    else await field.fill(value);
  }
}

const next = (page: Page) => page.getByRole("button", { name: "Next", exact: true }).click();
export const stepHeading = (page: Page, name: string) =>
  expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

/** Completes every step up to, but not including, the final submit. */
export async function completeForm(page: Page, email: string) {
  await stepHeading(page, "The basics");
  await next(page);
  await expect(page.getByText("This one's needed.").first()).toBeVisible();
  await addPhoto(page);
  await page.getByText("Me", { exact: true }).click();
  await page.getByText("Woman", { exact: true }).click();
  await fill(page, {
    firstName: "Meera", lastName: "Iyer", dateOfBirth: "1995-07-21", heightInches: "64", city: "Dallas", region: "Texas",
  });
  await shot(page, "form-basics");
  await next(page);

  await stepHeading(page, "Your roots");
  await fill(page, { religion: "Hindu", motherTongue: "Tamil", gotra: "Bharadwaja", blessing: "॥ श्री गणेशाय नमः ॥" });
  // A refresh keeps the answers and the step.
  await page.reload();
  await stepHeading(page, "Your roots");
  await expect(page.locator("#field-gotra")).toHaveValue("Bharadwaja");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByAltText("Your chosen photo")).toBeVisible();
  await next(page);
  await next(page);

  await stepHeading(page, "Work and life");
  await fill(page, {
    education: "MS in Computer Science", college: "UT Dallas", occupation: "Software engineer",
    employer: "A health-tech company", diet: "Vegetarian", interests: "Carnatic music, hiking, baking",
  });
  await next(page);

  await stepHeading(page, "Family");
  await fill(page, {
    fatherName: "R. Iyer", fatherOccupation: "Retired bank manager", motherName: "L. Iyer",
    motherOccupation: "Music teacher", siblings: "One elder sister, married", nativePlace: "Thanjavur, Tamil Nadu",
    familyNote: "A close family that loves music and long Sunday lunches.",
  });
  await next(page);

  await stepHeading(page, "Your vibe");
  await fill(page, {
    sunday: "Filter coffee, a long hike and dinner at my sister's.",
    describe: "The calm one who still wins every card game.",
    lookingFor: "is warm and grounded, and has a life they enjoy.",
  });
  await next(page);

  await stepHeading(page, "Where to send it");
  await fill(page, { email, parentEmail: "mum@example.com", phone: "+1 (214) 555-0142" });
  await page.locator("#field-showContact").check();
  await page.locator("#field-consentAge").check();
  await page.locator("#field-consentData").check();
}
