/**
 * Read-only smoke tests against a real deployment (E2E_BASE_URL, default UAT).
 * Nothing here creates data: no booking is submitted, nobody logs in.
 */
import { test, expect } from "@playwright/test";
import { t } from "../support/ui.js";

const settingsResponse = (page) => page.waitForResponse((r) => /\/settings\/common$/.test(new URL(r.url()).pathname));

test("home loads with the dropzone settings from the backend", async ({ page }) => {
  const res = settingsResponse(page);
  await page.goto("/");
  const settings = await (await res).json();
  expect((await res).status()).toBe(200);
  expect(settings.success).toBe(true);
  await expect(page).toHaveURL(/\/de\/home$/);
  await expect(page).toHaveTitle(settings.payload.dropzone.name);
  await expect(page.getByText(t("tandem.book"))).toBeVisible();
});

test("FAQ shows the backend's entries", async ({ page }) => {
  const res = settingsResponse(page);
  await page.goto("/de/faq");
  const faq = (await (await res).json()).payload.faq || [];
  await expect(page.getByRole("heading", { name: t("faq.faq") })).toBeVisible();
  await expect(page.locator(".v-expansion-panel")).toHaveCount(faq.length);
});

test("English URL loads English texts and settings", async ({ page }) => {
  const res = settingsResponse(page);
  await page.goto("/en/home");
  expect((await res).request().headers()["accept-language"]).toBe("en");
  await expect(page.getByText(t("tandem.book", {}, "en"))).toBeVisible();
});

test("slot search answers and renders the slot panel", async ({ page }) => {
  await page.goto("/de/home");
  const res = page.waitForResponse((r) => /\/appointment\/slots$/.test(new URL(r.url()).pathname));
  await page.getByRole("button", { name: t("search") }).click();
  expect((await res).status()).toBe(200);
  const panel = page.locator("#availableSlotsPanel");
  await expect(panel).toBeVisible();
  await expect(panel.getByText(t("slot.noFreeFound")).or(panel.locator(".v-expansion-panel").first())).toBeVisible();
});

test("protected pages redirect to the Auth0 login", async ({ page, baseURL }) => {
  await page.goto("/de/appointments");
  await expect.poll(() => new URL(page.url()).origin, { timeout: 15_000 }).not.toBe(new URL(baseURL).origin);
  expect(page.url()).toMatch(/\/authorize|\/login|\/u\/login/);
});
