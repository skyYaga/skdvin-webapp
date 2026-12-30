/**
 * Automated accessibility checks (axe-core, WCAG 2.2 A/AA) on the main screens.
 *
 * Fails on any serious or critical violation that is not listed in KNOWN.
 * KNOWN documents violations that are scheduled for a later PR of the UX plan;
 * remove an entry when it is fixed (the test also fails if a KNOWN entry no
 * longer occurs, so the list can't go stale).
 */
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "../support/fixtures.js";
import { BookingPage } from "../support/booking.js";
import { t } from "../support/ui.js";
import { adminJumpday, appointment, isoDate } from "../support/data.js";

// Empty since Vuetify 4 fixed the date picker's month/year button
// (label-content-name-mismatch). Format: { "screen[@viewport]": ["rule-id"] }
const KNOWN = {};

async function expectAccessible(page, screen, viewport) {
  // let transitions (dialogs, expansion panels) settle
  await page.waitForTimeout(300);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const serious = result.violations.filter((v) =>
    ["serious", "critical"].includes(v.impact),
  );
  const ids = [...new Set(serious.map((v) => v.id))].sort();
  const known = [
    ...new Set([
      ...(KNOWN[screen] || []),
      ...(KNOWN[`${screen}@${viewport}`] || []),
    ]),
  ].sort();
  const unexpected = serious
    .filter((v) => !known.includes(v.id))
    .map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes
          .map((n) => n.target.join(" "))
          .slice(0, 3)
          .join(", ")}`,
    );
  expect(unexpected, `${screen}: unexpected accessibility violations`).toEqual(
    [],
  );
  expect(
    ids,
    `${screen}: a KNOWN violation is fixed, remove it from KNOWN`,
  ).toEqual(known);
}

for (const viewport of [
  { name: "desktop", size: { width: 1280, height: 800 } },
  { name: "mobile", size: { width: 375, height: 812 } },
  // the app follows the system setting, so this runs every screen in the dark theme
  { name: "dark", size: { width: 1280, height: 800 }, colorScheme: "dark" },
]) {
  test.describe(`accessibility (${viewport.name})`, () => {
    test.use({
      viewport: viewport.size,
      colorScheme: viewport.colorScheme ?? "light",
    });

    test("customer booking flow", async ({ page, api }) => {
      // axe on six screens: can pass 30 s when the whole suite runs in parallel
      test.slow();
      const booking = new BookingPage(page);
      await booking.goto();
      await expectAccessible(page, "booking-home", viewport.name);

      await booking.choose({ tandem: 2 });
      await booking.search();
      await expect(booking.slotsPanel).toBeVisible();
      await expectAccessible(page, "booking-slots", viewport.name);

      await booking.slotsPanel
        .getByRole("button", { name: /^\d\d:\d\d$/ })
        .first()
        .click();
      await booking.fillCustomer();
      await booking.fillJumper(1);
      await booking.fillJumper(2, {
        firstName: "Kid",
        lastName: "Young",
        dateOfBirth: "2010-03-03",
      });
      await expectAccessible(page, "booking-customer", viewport.name);

      await booking.continue();
      await expectAccessible(page, "booking-review", viewport.name);

      await booking.acceptTermsAndBook();
      await expect(page).toHaveURL(/appointment\/confirm/);
      await expectAccessible(page, "booking-confirm", viewport.name);
    });

    test("verify and FAQ pages", async ({ page, api }) => {
      await page.goto("/de/appointment/verify?id=1&token=abc");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/./);
      await expectAccessible(page, "verify", viewport.name);
      await page.goto("/de/faq");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectAccessible(page, "faq", viewport.name);
    });

    test("admin pages", async ({ page, api, loginAs }) => {
      await loginAs("admin");
      api.setAppointments([
        appointment({ time: "10:00" }),
        appointment({ time: "10:00", state: "UNCONFIRMED", note: "Gruppe" }),
        appointment({ time: "11:30", state: "ACTIVE" }),
      ]);
      await page.goto("/de/jumpdays");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectAccessible(page, "admin-jumpdays", viewport.name);

      await page.goto(`/de/appointments?date=${isoDate(adminJumpday())}`);
      await expect(page.locator("h2.appointment-time").first()).toBeVisible();
      await expectAccessible(page, "admin-appointments", viewport.name);

      await page.locator("a.appointment-link").first().click();
      await expect(page).toHaveURL(/appointments\/\d+/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectAccessible(page, "admin-appointment-details", viewport.name);

      await page.goto("/de/tandemmaster");
      await expect(page.locator(".v-data-table")).toBeVisible();
      await expectAccessible(page, "admin-tandemmaster", viewport.name);

      await page.goto("/de/settings/users");
      await expect(page.locator(".v-data-table")).toBeVisible();
      await expectAccessible(page, "admin-users", viewport.name);
    });

    test("tandemmaster profile", async ({ page, api, loginAs }) => {
      await loginAs("tandemmaster");
      await page.goto("/de/profile");
      await expect(
        page.getByRole("heading", { level: 1, name: t("profile") }),
      ).toBeVisible();
      await expect(page.getByText("tm@e2e.example")).toBeVisible();
      await expectAccessible(page, "tm-profile", viewport.name);

      await page.goto("/de/jumpdays");
      await expect(page.getByText(t("jumpday.readonlyHint"))).toBeVisible();
      await expectAccessible(page, "tm-jumpdays", viewport.name);
    });
  });
}
