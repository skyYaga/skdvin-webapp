import { test, expect } from "../support/fixtures.js";
import { t } from "../support/ui.js";

const nav = (page) => page.locator(".v-navigation-drawer");
const adminEntries = [
  "jumpday.jumpdays",
  "appointment.appointments",
  "voucher.legacy-vouchers",
  "tandemmaster.tandemmaster",
  "videoflyer.videoflyer",
  "research.research",
];

test.describe("roles", () => {
  test("admin sees all management pages and settings", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("admin");
    await page.goto("/de/home");
    for (const key of adminEntries)
      await expect(nav(page).getByText(t(key), { exact: true })).toBeVisible();
    await expect(nav(page).getByText(t("settings.settings"))).toBeVisible();
    await expect(nav(page).getByText(t("logout"))).toBeVisible();
    await expect(nav(page).getByText(t("login"))).toHaveCount(0);
  });

  test("moderator sees management pages but not settings", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("moderator");
    await page.goto("/de/home");
    for (const key of adminEntries)
      await expect(nav(page).getByText(t(key), { exact: true })).toBeVisible();
    await expect(nav(page).getByText(t("settings.settings"))).toHaveCount(0);
  });

  test("tandemmaster only sees the profile", async ({ page, api, loginAs }) => {
    await loginAs("tandemmaster");
    await page.goto("/de/home");
    await expect(nav(page).getByText(t("profile"))).toBeVisible();
    for (const key of adminEntries)
      await expect(nav(page).getByText(t(key), { exact: true })).toHaveCount(0);

    await nav(page).getByText(t("profile")).click();
    await expect(page).toHaveURL(/\/de\/profile$/);
    await expect(
      page.getByRole("heading", { level: 1, name: t("profile") }),
    ).toBeVisible();
    await expect(page.getByText("tm@e2e.example")).toBeVisible();
    // roles are shown with a readable name, not the raw claim value
    await expect(
      page
        .getByRole("listitem")
        .filter({ hasText: t("roleNames.ROLE_TANDEMMASTER") }),
    ).toBeVisible();
    await expect(page.getByText("ROLE_TANDEMMASTER")).toHaveCount(0);
  });

  test("access denied by the backend shows an error instead of data", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("tandemmaster");
    api.fail("GET /jumpday", 403, "Forbidden");
    await page.goto("/de/appointments");
    await expect(page.getByRole("alert")).toContainText(t("accessdenied"));
    await expect(
      page.getByRole("heading", { name: t("appointment.appointments") }),
    ).toHaveCount(0);
  });

  test("logout returns to the start page", async ({ page, api, loginAs }) => {
    await loginAs("admin");
    await page.goto("/de/home");
    await nav(page).getByText(t("logout")).click();
    const call = await page.evaluate(() => window.__e2e.logoutCalls[0]);
    expect(call.logoutParams.returnTo).toMatch(/^http:\/\/localhost:\d+$/);
  });
});
