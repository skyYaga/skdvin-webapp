/**
 * Read-only smoke tests against a real deployment (E2E_BASE_URL, default UAT).
 * Nothing here creates data: no booking is submitted, nobody logs in.
 */
import { test, expect } from "@playwright/test";
import { t } from "../support/ui.js";
import * as data from "../support/data.js";

const settingsResponse = (page) =>
  page.waitForResponse((r) =>
    /\/settings\/common$/.test(new URL(r.url()).pathname),
  );

test("home loads with the dropzone settings from the backend", async ({
  page,
}) => {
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
  const res = page.waitForResponse((r) =>
    /\/appointment\/slots$/.test(new URL(r.url()).pathname),
  );
  await page.getByRole("button", { name: t("search") }).click();
  expect((await res).status()).toBe(200);
  const panel = page.locator("#availableSlotsPanel");
  await expect(panel).toBeVisible();
  // Either the empty state or the first time button ("10:00"), depending on
  // UAT's jump days. Read-only: no slot is picked.
  await expect(
    panel
      .getByText(t("slot.noFreeFound"))
      .or(panel.getByRole("button", { name: /^\d{1,2}:\d{2}$/ }).first()),
  ).toBeVisible();
});

test("protected pages redirect to the Auth0 login", async ({
  page,
  baseURL,
}) => {
  await page.goto("/de/appointments");
  await expect
    .poll(() => new URL(page.url()).origin, { timeout: 15_000 })
    .not.toBe(new URL(baseURL).origin);
  expect(page.url()).toMatch(/\/authorize|\/login|\/u\/login/);
});

// The mocked suite's fake data must keep matching the real API. These compare
// the field names of live (public, read-only) responses with e2e/support/data.js.
test.describe("mock data matches the real API", () => {
  const keys = (o) => Object.keys(o || {}).sort();

  test("public settings", async ({ request, browser }) => {
    const real = (
      await (
        await request.get(`${await apiBase(browser)}/settings/common`)
      ).json()
    ).payload;
    const mock = data.commonSettings();
    expect(keys(real)).toEqual(expect.arrayContaining(keys(mock)));
    expect(keys(real.dropzone)).toEqual(
      expect.arrayContaining(keys(mock.dropzone)),
    );
    if (real.faq?.length) expect(keys(real.faq[0])).toEqual(keys(mock.faq[0]));
  });

  test("free slots", async ({ request, browser }) => {
    const res = await request.get(
      `${await apiBase(browser)}/appointment/slots`,
      {
        params: { tandem: 1, picOrVid: 0, picAndVid: 0, handcam: 0 },
      },
    );
    expect(res.status()).toBe(200);
    const body = await res.json();
    // No free slots (e.g. no upcoming jumpday): success false, payload null
    if (!body.success && body.payload === null) return;
    expect(Array.isArray(body.payload)).toBe(true);
    if (body.payload.length)
      expect(keys(body.payload[0])).toEqual(keys(data.slots()[0]));
  });
});

/** The API base the deployed app talks to (VITE_API is inlined at build time). */
let cachedApiBase;
async function apiBase(browser) {
  if (process.env.E2E_API_URL) return process.env.E2E_API_URL;
  if (!cachedApiBase) {
    const page = await browser.newPage();
    const res = page.waitForResponse((r) =>
      /\/settings\/common$/.test(new URL(r.url()).pathname),
    );
    await page.goto("/");
    cachedApiBase = (await res).url().replace(/\/settings\/common$/, "");
    await page.close();
  }
  return cachedApiBase;
}
