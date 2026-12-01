import { expect, test } from "@playwright/test";

test("demo sign-in does not exist in a production build", async ({ page, request }) => {
  const response = await request.post("/api/dev-login");
  expect(response.status()).toBe(404);
  const signUp = await request.post("/api/auth/sign-up/email", {
    data: { email: "x@example.com", password: "password12345", name: "x" },
    headers: { origin: "http://localhost:3211" },
  });
  expect(signUp.ok()).toBe(false);

  await page.goto("/sign-in");
  await expect(page.getByRole("button", { name: /demo sign in/i })).toHaveCount(0);
});

test("Continue with Google starts the OAuth flow with this site's callback", async ({ page }) => {
  let authorize: URL | undefined;
  await page.route("https://accounts.google.com/**", async (route) => {
    authorize ??= new URL(route.request().url());
    await route.fulfill({ status: 200, contentType: "text/html", body: "stub" });
  });
  await page.goto("/sign-in?next=/biodata/edit");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect.poll(() => authorize?.searchParams.get("client_id")).toContain("test-client-id");
  expect(authorize!.searchParams.get("redirect_uri")).toBe("http://localhost:3211/api/auth/callback/google");
  expect(authorize!.searchParams.get("scope")).toContain("email");

  // The state cookie set during sign-in is honoured on return: cancelling at Google
  // comes back to our own sign-in page. (The real code exchange needs live credentials.)
  const state = authorize!.searchParams.get("state")!;
  expect((await page.context().cookies()).some((c) => c.name.endsWith("better-auth.state"))).toBe(true);
  await page.goto(`/api/auth/callback/google?error=access_denied&state=${encodeURIComponent(state)}`);
  await expect(page).toHaveURL(/localhost:3211\/sign-in\?.*error=access_denied/);
  await expect(page.getByRole("alert").filter({ hasText: "couldn't sign you in" })).toBeVisible();
});

test("signed-out visitors are sent to sign in, and sample events never show", async ({ page, request }) => {
  for (const path of ["/dashboard", "/biodata", "/biodata/edit"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/sign-in\?next=/);
  }
  expect((await request.get("/api/photo")).status()).toBe(404);
  await page.goto("/events");
  await expect(page.getByRole("heading", { name: "Events are coming soon" })).toBeVisible();
});
