import { test, expect } from "../support/fixtures.js";
import { calendarDay, selectOption, t } from "../support/ui.js";
import {
  adminJumpday,
  freeDayInCurrentMonth,
  isoDate,
} from "../support/data.js";

test.describe("admin: jumpdays", () => {
  test.beforeEach(async ({ loginAs }) => {
    await loginAs("admin");
  });

  const operating = (page) => page.getByLabel(t("operating"));
  const slotCard = (page, time) =>
    page.locator(".v-card").filter({
      has: page.locator(".v-card-title", {
        hasText: new RegExp(`^${time}$`),
      }),
    });
  const snackbar = (page) => page.locator(".v-snackbar__content");

  test("calendar marks jumpdays and today's slots are shown", async ({
    page,
    api,
  }) => {
    await page.goto("/de/jumpdays");
    await expect(
      page.getByRole("heading", { name: t("jumpday.jumpdays") }),
    ).toBeVisible();
    await expect
      .poll(() => api.calls("GET", "/jumpday")[0]?.query)
      .toEqual({ month: adminJumpday().toFormat("yyyy-MM") });

    await expect(
      calendarDay(page, isoDate(adminJumpday())).locator(
        ".v-date-picker-month__events",
      ),
    ).toHaveCount(1);
    await expect(
      calendarDay(page, isoDate(freeDayInCurrentMonth())).locator(
        ".v-date-picker-month__events",
      ),
    ).toHaveCount(0);

    await expect(operating(page)).toBeChecked();
    await expect(slotCard(page, "10:00")).toBeVisible();
    await expect(slotCard(page, "11:30")).toBeVisible();
  });

  test("creates a jumpday on a free date from the default admin settings", async ({
    page,
    api,
  }) => {
    const day = isoDate(freeDayInCurrentMonth());
    await page.goto("/de/jumpdays");
    await calendarDay(page, day).click();
    await expect(operating(page)).not.toBeChecked();

    await operating(page).check();
    await page.getByRole("button", { name: t("save"), exact: true }).click();

    await expect(snackbar(page)).toContainText(t("jumpday.update.successful"));
    const body = api.lastBody("POST", "/jumpday");
    expect(body).toMatchObject({ date: day, jumping: true });
    // admin settings: 10:00 - 13:00 every hour, 4 tandems, 2 videos, 1 handcam
    expect(body.slots.map((s) => s.time)).toEqual(["10:00", "11:00", "12:00"]);
    expect(body.slots[0]).toMatchObject({
      tandemTotal: 4,
      picOrVidTotal: 2,
      picAndVidTotal: 0,
      handcamTotal: 1,
      tandemAvailable: 4,
    });

    await expect(slotCard(page, "12:00")).toBeVisible();
    await expect(
      calendarDay(page, day).locator(".v-date-picker-month__events"),
    ).toHaveCount(1);
  });

  test("changes slot capacity and adds a slot", async ({ page, api }) => {
    const day = isoDate(adminJumpday());
    await page.goto("/de/jumpdays");

    // tandem capacity of the 10:00 slot: 4 -> 3
    const tandemRow = slotCard(page, "10:00")
      .getByRole("row")
      .filter({ hasText: t("tandem.tandems") });
    await tandemRow.locator(".v-field").click();
    await page
      .locator(".v-overlay--active .v-list-item")
      .filter({ hasText: /^3$/ })
      .click();

    // add a 14:00 slot
    const editPanel = page
      .locator(".v-card")
      .filter({ has: operating(page) })
      .first();
    await selectOption(page, editPanel, t("timeUnit.hour"), "14");
    await page.getByRole("button", { name: t("slot.add") }).click();
    await expect(slotCard(page, "14:00")).toBeVisible();

    await page.getByRole("button", { name: t("update"), exact: true }).click();
    await expect(snackbar(page)).toContainText(t("jumpday.update.successful"));

    const put = api.calls("PUT", `/jumpday/${day}`).at(-1).body;
    expect(put.slots.find((s) => s.time === "10:00").tandemTotal).toBe(3);
    expect(put.slots.map((s) => s.time)).toEqual(["10:00", "11:30", "14:00"]);
  });

  test("removing a slot can be undone", async ({ page, api }) => {
    await page.goto("/de/jumpdays");
    // fixture slots have no bookings, so they can be removed
    const card11 = slotCard(page, "11:30");
    await card11
      .getByRole("button", { name: t("a11y.deleteSlot", { time: "11:30" }) })
      .click();
    await expect(card11).toHaveCount(0);
    await expect(snackbar(page)).toContainText(
      t("slotRemoved", { time: "11:30" }),
    );
    await page
      .locator(".v-snackbar")
      .getByRole("button", { name: t("undo") })
      .click();
    await expect(slotCard(page, "11:30")).toBeVisible();
    expect(api.calls("PUT", /^\/jumpday\//)).toHaveLength(0);
  });

  test("deletes a jumpday without bookings", async ({ page, api }) => {
    const day = isoDate(adminJumpday());
    await page.goto("/de/jumpdays");
    await operating(page).uncheck();
    await page.getByRole("button", { name: t("jumpday.delete") }).click();
    await expect(snackbar(page)).toContainText(t("jumpday.update.successful"));
    expect(api.calls("DELETE", `/jumpday/${day}`)).toHaveLength(1);
    await expect(
      calendarDay(page, day).locator(".v-date-picker-month__events"),
    ).toHaveCount(0);
  });

  test("a jumpday with bookings cannot be switched off", async ({
    page,
    api,
  }) => {
    api.setJumpdays([
      {
        ...api.state.jumpdays[0],
        slots: [
          {
            ...api.state.jumpdays[0].slots[0],
            appointments: [{ appointmentId: 1 }],
            tandemBooked: 1,
          },
        ],
      },
    ]);
    await page.goto("/de/jumpdays");
    await expect(operating(page)).toBeDisabled();
  });

  test("a failed save shows the backend error", async ({ page, api }) => {
    api.fail("POST /jumpday", 400, "Jumpday already exists");
    await page.goto("/de/jumpdays");
    await calendarDay(page, isoDate(freeDayInCurrentMonth())).click();
    await operating(page).check();
    await page.getByRole("button", { name: t("save"), exact: true }).click();
    await expect(snackbar(page)).toContainText("Jumpday already exists");
  });
});
