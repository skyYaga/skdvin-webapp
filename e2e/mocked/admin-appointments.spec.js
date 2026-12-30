import { test, expect } from "../support/fixtures.js";
import { field, t } from "../support/ui.js";
import { BookingPage, customer } from "../support/booking.js";
import {
  adminJumpday,
  appointment,
  commonSettings,
  isoDate,
} from "../support/data.js";

test.describe("admin: appointments", () => {
  const day = isoDate(adminJumpday());
  let erika, john, late;

  test.beforeEach(async ({ api, loginAs }) => {
    await loginAs("admin");
    erika = appointment({ time: "10:00" });
    john = appointment({
      time: "10:00",
      tandem: 2,
      picOrVid: 0,
      handcam: 1,
      note: "Gruppe vom Verein",
      customer: {
        ...appointment().customer,
        firstName: "John",
        lastName: "Doe",
      },
    });
    late = appointment({
      time: "11:30",
      state: "UNCONFIRMED",
      customer: {
        ...appointment().customer,
        firstName: "Lena",
        lastName: "Late",
      },
    });
    api.setAppointments([erika, john, late]);
  });

  const card = (page, a) =>
    page.locator(".v-card").filter({
      has: page.getByRole("link", {
        name: new RegExp(`^${a.appointmentId} ${a.customer.firstName}`),
      }),
    });

  test("lists the day's appointments grouped by time", async ({
    page,
    api,
  }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await expect(
      page.getByRole("heading", { name: t("appointment.appointments") }),
    ).toBeVisible();
    const timeHeadings = page.locator("h2.appointment-time");
    await expect(timeHeadings).toHaveText([/^10:00/, /^11:30/]);
    // tandems per time: Erika 1 + John 2
    await expect(timeHeadings.first()).toContainText(
      `3× ${t("tandem.tandem")}`,
    );
    // each time group is a region named by its heading
    await expect(page.getByRole("region", { name: /^10:00/ })).toBeVisible();
    await expect(card(page, erika)).toContainText(`1x ${t("tandem.tandem")}`);
    await expect(card(page, john)).toContainText(`2x ${t("tandem.tandem")}`);
    await expect(card(page, john)).toContainText(`1x ${t("handcam.handcam")}`);
    await expect(card(page, john)).toContainText("Gruppe vom Verein");
    // state as text, not only by colour
    await expect(card(page, late)).toContainText(
      t("appointmentState.UNCONFIRMED"),
    );
    await expect(card(page, erika)).toContainText(
      t("appointmentState.CONFIRMED"),
    );
    expect(
      api.calls("GET", `/appointment/date/${day}`)[0].headers.authorization,
    ).toBe("Bearer e2e-token");
  });

  const stateButton = (page, a, state) =>
    card(page, a).getByRole("button", {
      name: t(`appointmentState.${state}`),
      exact: true,
    });

  test("sets an appointment active and done", async ({ page, api }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await expect(stateButton(page, erika, "CONFIRMED")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await stateButton(page, erika, "ACTIVE").click();
    await expect(stateButton(page, erika, "ACTIVE")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(card(page, erika).locator(".v-chip")).toHaveText(
      t("appointmentState.ACTIVE"),
    );
    await stateButton(page, erika, "DONE").click();
    await expect(card(page, erika).locator(".v-chip")).toHaveText(
      t("appointmentState.DONE"),
    );
    // Poll: the chip updates optimistically, before the PATCH reaches the mock
    await expect
      .poll(() =>
        api
          .calls("PATCH", `/appointment/${erika.appointmentId}`)
          .map((c) => c.body),
      )
      .toEqual([{ state: "ACTIVE" }, { state: "DONE" }]);
  });

  test("a failed state change goes back and says so", async ({ page, api }) => {
    api.fail(`PATCH /appointment/${erika.appointmentId}`, 403, "forbidden");
    await page.goto(`/de/appointments?date=${day}`);
    await stateButton(page, erika, "ACTIVE").click();
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: t("appointmentState.changeError") }),
    ).toBeVisible();
    await expect(stateButton(page, erika, "CONFIRMED")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(card(page, erika).locator(".v-chip")).toHaveText(
      t("appointmentState.CONFIRMED"),
    );
  });

  test("the customer name is a real link to the details", async ({
    page,
    api,
  }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await expect(card(page, erika).getByRole("link")).toHaveAttribute(
      "href",
      `/de/appointments/${erika.appointmentId}`,
    );
  });

  test("a day without appointments says so", async ({ page, api }) => {
    api.setAppointments([]);
    await page.goto(`/de/appointments?date=${day}`);
    await expect(page.getByText(t("appointmentsEmpty"))).toBeVisible();
  });

  test("opens details and updates the customer", async ({ page, api }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await card(page, erika).getByRole("link").click();
    await expect(page).toHaveURL(
      new RegExp(`/de/appointments/${erika.appointmentId}$`),
    );
    await expect(
      page.getByRole("heading", { name: t("appointment.details") }),
    ).toBeVisible();

    const lastName = field(page, t("lastName")).first();
    await expect(lastName).toHaveValue("Mustermann");
    await lastName.fill("Musterfrau");
    await page.getByRole("button", { name: t("update"), exact: true }).click();

    await expect(page.locator(".v-snackbar__content")).toContainText(
      t("appointment.update.successful"),
    );
    const put = api.lastBody("PUT", "/appointment");
    expect(put.appointmentId).toBe(erika.appointmentId);
    expect(put.customer.lastName).toBe("Musterfrau");

    await page
      .getByRole("button", { name: t("appointment.overview.back") })
      .click();
    await expect(page).toHaveURL(new RegExp(`/de/appointments\\?date=${day}$`));
    await expect(card(page, erika)).toContainText("Musterfrau");
  });

  test("deletes an appointment after confirmation", async ({ page, api }) => {
    await page.goto(`/de/appointments/${john.appointmentId}`);
    await page
      .getByRole("button", { name: t("appointment.delete.message") })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(t("appointment.delete.question"));
    await dialog.getByRole("button", { name: t("delete") }).click();
    await expect(page).toHaveURL(new RegExp(`/de/appointments\\?date=${day}$`));
    expect(
      api.calls("DELETE", `/appointment/${john.appointmentId}`),
    ).toHaveLength(1);
    await expect(card(page, john)).toHaveCount(0);
    await expect(card(page, erika)).toBeVisible();
  });

  test("cancelling the delete dialog keeps the appointment", async ({
    page,
    api,
  }) => {
    await page.goto(`/de/appointments/${john.appointmentId}`);
    await page
      .getByRole("button", { name: t("appointment.delete.message") })
      .click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: t("cancel") })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(api.calls("DELETE", /^\/appointment\//)).toHaveLength(0);
  });

  test("admin booking skips jumper details and email confirmation", async ({
    page,
    api,
  }) => {
    // the dropzone's thank-you page is for customers only: staff stay in the app
    api.setCommonSettings({
      dropzone: {
        ...commonSettings().dropzone,
        bookingSuccessUrl: "https://dz.e2e.example/danke",
      },
    });
    const booking = new BookingPage(page);
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.customerForm.getByLabel(t("booking.admin")).check();
    await expect(booking.jumperForm(1)).toHaveCount(0);
    await booking.fillCustomer();
    await booking.customerForm.getByLabel(t("notes")).fill("Telefonbuchung");
    await booking.continue();

    // no jump regulations / privacy checkboxes for staff
    await expect(
      booking.confirmationForm.getByLabel(t("jumpregulations.accept")),
    ).toHaveCount(0);
    await booking.confirmationForm
      .getByRole("button", { name: t("book"), exact: true })
      .click();

    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    await expect(
      page.getByText(t("appointment.booking.success")),
    ).toBeVisible();
    await expect(page.getByText(t("almostdone"))).toHaveCount(0);

    const post = api.calls("POST", "/appointment/admin")[0];
    expect(post.headers.authorization).toBe("Bearer e2e-token");
    expect(post.body).toMatchObject({
      tandem: 1,
      note: "Telefonbuchung",
      customer: { ...customer, jumpers: [] },
    });
    expect(api.calls("POST", "/appointment")).toHaveLength(0);
  });
});
