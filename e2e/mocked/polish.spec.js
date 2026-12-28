import { test, expect } from "../support/fixtures.js";
import { t } from "../support/ui.js";
import { adminJumpday, appointment, isoDate } from "../support/data.js";

test.describe("dark mode", () => {
  test("follows the system setting", async ({ page, api }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/de/home");
    await expect(page.locator(".v-application")).toHaveClass(/v-theme--dark/);
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  });

  test("the toggle switches and is remembered", async ({ page, api }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/de/home");
    const toggle = page.getByRole("button", { name: t("a11y.darkMode") });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".v-application")).toHaveClass(/v-theme--dark/);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#2a2a2a",
    );

    await page.reload();
    await expect(page.locator(".v-application")).toHaveClass(/v-theme--dark/);
    await page.getByRole("button", { name: t("a11y.darkMode") }).click();
    await expect(page.locator(".v-application")).toHaveClass(/v-theme--light/);
  });
});

test.describe("installable app", () => {
  test("links a valid manifest with icons", async ({ page, api, request }) => {
    await page.goto("/de/home");
    const href = await page
      .locator('link[rel="manifest"]')
      .getAttribute("href");
    const res = await request.get(href);
    expect(res.ok()).toBe(true);
    const manifest = await res.json();
    expect(manifest).toMatchObject({
      display: "standalone",
      start_url: "/",
      theme_color: "#c62828",
    });
    const sizes = manifest.icons.map((i) => `${i.sizes} ${i.purpose}`);
    expect(sizes).toEqual(
      expect.arrayContaining([
        "192x192 any",
        "512x512 any",
        "512x512 maskable",
      ]),
    );
    for (const icon of manifest.icons) {
      const img = await request.get(icon.src);
      expect(img.ok(), icon.src).toBe(true);
      expect(img.headers()["content-type"]).toContain("image/png");
    }
    const apple = await page
      .locator('link[rel="apple-touch-icon"]')
      .getAttribute("href");
    expect((await request.get(apple)).ok()).toBe(true);
    const favicon = await request.get(
      await page.locator('link[rel="icon"]').getAttribute("href"),
    );
    expect(favicon.ok()).toBe(true);
    expect((await favicon.body()).length).toBeGreaterThan(0);
  });
});

test.describe("hero image", () => {
  test("loads a modern format at a size fitting the screen", async ({
    page,
    api,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const images = [];
    page.on(
      "request",
      (r) => r.resourceType() === "image" && images.push(r.url()),
    );
    await page.goto("/de/home");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect
      .poll(() =>
        images.some((u) => /tandem-background-960[^/]*\.(avif|webp)/.test(u)),
      )
      .toBe(true);
    expect(images.some((u) => /tandem-background-1920/.test(u))).toBe(false);
  });
});

test.describe("appointments list view", () => {
  const day = isoDate(adminJumpday());

  test.beforeEach(async ({ api, loginAs }) => {
    await loginAs("admin");
    api.setAppointments([
      appointment({
        time: "11:30",
        state: "ACTIVE",
        customer: {
          ...appointment().customer,
          firstName: "Lena",
          lastName: "Late",
        },
      }),
      appointment({ time: "10:00", note: "Gruppe" }),
    ]);
  });

  test("switches to a compact table and remembers it", async ({
    page,
    api,
  }) => {
    await page.goto(`/de/appointments?date=${day}`);
    const listButton = page.getByRole("button", {
      name: t("appointmentsView.list"),
    });
    await listButton.click();
    await expect(listButton).toHaveAttribute("aria-pressed", "true");

    const table = page.getByRole("table");
    const rows = table.locator("tbody tr");
    await expect(rows).toHaveCount(2);
    // sorted by time
    await expect(rows.first()).toContainText("10:00");
    await expect(rows.first()).toContainText("Gruppe");
    await expect(rows.nth(1)).toContainText("Lena Late");
    await expect(rows.nth(1)).toContainText(t("appointmentState.ACTIVE"));
    await expect(
      table.getByRole("columnheader", {
        name: t("appointmentsView.changeState"),
      }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(2);
    await expect(page.locator("h2.appointment-time")).toHaveCount(0);
  });

  test("changes the state from the list", async ({ page, api }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await page
      .getByRole("button", { name: t("appointmentsView.list") })
      .click();
    const row = page.getByRole("table").locator("tbody tr").first();
    await row
      .getByRole("button", { name: t("appointmentState.DONE"), exact: true })
      .click();
    await expect(row.locator(".v-chip")).toHaveText(t("appointmentState.DONE"));
    // Poll: the chip updates optimistically, before the PATCH reaches the mock
    await expect
      .poll(() => api.calls("PATCH", /^\/appointment\/\d+$/).map((c) => c.body))
      .toEqual([{ state: "DONE" }]);
  });
});

test.describe("info dialog", () => {
  test("explains an option, links the price list and closes", async ({
    page,
    api,
  }) => {
    await page.goto("/de/home");
    const topic = t("handcam.handcam");
    await page
      .getByRole("button", { name: t("a11y.moreInfo", { topic }) })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: topic })).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: t("pricelist.open") }),
    ).toHaveAttribute("target", "_blank");

    await dialog.getByRole("button", { name: t("a11y.close") }).click();
    await expect(dialog).toBeHidden();

    await page
      .getByRole("button", { name: t("a11y.moreInfo", { topic }) })
      .click();
    // Escape only closes once the overlay is active and focused: wait for it, or the key is lost on slow runners
    await expect(
      page.getByRole("dialog").getByRole("heading", { name: topic }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
