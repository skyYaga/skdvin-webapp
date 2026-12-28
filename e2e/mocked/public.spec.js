import { test, expect } from "../support/fixtures.js";
import { t } from "../support/ui.js";

test.describe("public pages", () => {
  test("home loads common settings into title, app bar and welcome card", async ({
    page,
    api,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/de\/home$/);
    await expect(page).toHaveTitle("E2E Dropzone");
    await expect(page.locator(".v-app-bar")).toContainText("E2E Dropzone");
    await expect(
      page.getByText(t("welcome.title", { name: "E2E Dropzone" })),
    ).toBeVisible();
    expect(
      api.calls("GET", "/settings/common")[0].headers["accept-language"],
    ).toBe("de");
  });

  test("shows the homepage hint from the settings", async ({ page, api }) => {
    api.setCommonSettings({
      homepageHintTitle: "Winterpause",
      homepageHint: "Ab März springen wir wieder.",
    });
    await page.goto("/de/home");
    const hint = page.locator(".v-alert").filter({ hasText: "Winterpause" });
    await expect(hint).toContainText("Ab März springen wir wieder.");
  });

  test("no homepage hint when the settings have none", async ({
    page,
    api,
  }) => {
    await page.goto("/de/home");
    await expect(page.getByText(t("tandem.book"))).toBeVisible();
    // (Vuetify field message areas also have role=alert, so look for v-alert)
    await expect(page.locator(".v-alert")).toHaveCount(0);
  });

  test("FAQ lists the entries from the settings", async ({ page, api }) => {
    await page.goto("/de/faq");
    const faq = api.state.commonSettings.faq;
    await page.getByRole("button", { name: faq[0].question }).click();
    await expect(page.getByText(faq[0].answer)).toBeVisible();
    await expect(
      page.getByRole("button", { name: faq[1].question }),
    ).toBeVisible();
  });

  test("switching the language to English changes URL, texts and settings locale", async ({
    page,
    api,
  }) => {
    await page.goto("/de/home");
    await expect(page.getByText(t("tandem.book"))).toBeVisible();
    await page
      .locator(".v-app-bar")
      .getByRole("button", { name: /Deutsch/ })
      .click();
    await page.getByText(t("English"), { exact: true }).click();
    await expect(page).toHaveURL(/\/en\/home$/);
    await expect(page.getByText(t("tandem.book", {}, "en"))).toBeVisible();
    expect(
      api.calls("GET", "/settings/common").at(-1).headers["accept-language"],
    ).toBe("en");
  });

  test("the language switcher works with the keyboard and updates <html lang>", async ({
    page,
    api,
  }) => {
    await page.goto("/de/home");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    const switcher = page
      .locator(".v-app-bar")
      .getByRole("button", { name: /Deutsch/ });
    await switcher.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("menuitem", { name: t("English") }),
    ).toBeVisible();
    // Escape closes the menu again
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menuitem")).toHaveCount(0);
    await expect(switcher).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("menuitem", { name: t("English") }),
    ).toBeVisible();
    // Tab moves focus into the menu, the arrow keys to an entry, Enter picks it
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowDown");
    await expect(
      page.getByRole("menuitem", { name: t("English") }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/en\/home$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("the menu button has an accessible name", async ({ page, api }) => {
    await page.goto("/de/home");
    await expect(
      page.getByRole("button", { name: t("a11y.openMenu") }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: t("a11y.mainNav") }),
    ).toBeVisible();
  });

  test("opening an English URL directly loads English settings", async ({
    page,
    api,
  }) => {
    await page.goto("/en/faq");
    await expect(
      page.getByRole("heading", { name: t("faq.faq", {}, "en") }),
    ).toBeVisible();
    await expect
      .poll(() => api.calls("GET", "/settings/common").length)
      .toBeGreaterThan(0);
    expect(
      api
        .calls("GET", "/settings/common")
        .map((c) => c.headers["accept-language"]),
    ).toEqual(["en"]);
  });

  test("unknown locale redirects to German", async ({ page, api }) => {
    await page.goto("/xx/home");
    await expect(page).toHaveURL(/\/de(\/home)?$/);
  });

  test("anonymous users only see public navigation", async ({ page, api }) => {
    await page.goto("/de/home");
    const nav = page.locator(".v-navigation-drawer");
    await expect(nav.getByText(t("login"))).toBeVisible();
    await expect(nav.getByText(t("faq.faq"))).toBeVisible();
    await expect(nav.getByText(t("jumpday.jumpdays"))).toHaveCount(0);
    await expect(nav.getByText(t("appointment.appointments"))).toHaveCount(0);
    await expect(nav.getByText(t("logout"))).toHaveCount(0);
  });

  test("deep link to a protected page asks Auth0 to log in and returns there", async ({
    page,
    api,
  }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/de/appointments");
    await expect
      .poll(() => page.evaluate(() => window.__e2e?.loginCalls?.length ?? 0))
      .toBe(1);
    const call = await page.evaluate(() => window.__e2e.loginCalls[0]);
    expect(call.appState.target).toBe("/de/appointments");
    expect(errors).toEqual([]);
  });

  test("login button triggers Auth0 login", async ({ page, api }) => {
    await page.goto("/de/home");
    await page.locator(".v-navigation-drawer").getByText(t("login")).click();
    await expect
      .poll(() => page.evaluate(() => window.__e2e.loginCalls.length))
      .toBe(1);
  });
});
