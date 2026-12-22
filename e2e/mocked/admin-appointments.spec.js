import { test, expect } from "../support/fixtures.js";
import { field, t } from "../support/ui.js";
import { BookingPage, customer } from "../support/booking.js";
import { adminJumpday, appointment, isoDate } from "../support/data.js";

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
      customer: { ...appointment().customer, firstName: "John", lastName: "Doe" },
    });
    late = appointment({ time: "11:30", state: "UNCONFIRMED", customer: { ...appointment().customer, firstName: "Lena", lastName: "Late" } });
    api.setAppointments([erika, john, late]);
  });

  const card = (page, a) =>
    page.locator(".v-card").filter({ has: page.getByRole("link", { name: new RegExp(`^${a.appointmentId} ${a.customer.firstName}`) }) });

  test("lists the day's appointments grouped by time", async ({ page, api }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await expect(page.getByRole("heading", { name: t("appointment.appointments") })).toBeVisible();
    await expect(page.locator(".text-h5")).toHaveText(["10:00", "11:30"]);
    await expect(card(page, erika)).toContainText(`1x ${t("tandem.tandem")}`);
    await expect(card(page, john)).toContainText(`2x ${t("tandem.tandem")}`);
    await expect(card(page, john)).toContainText(`1x ${t("handcam.handcam")}`);
    await expect(card(page, john).getByRole("textbox")).toHaveValue("Gruppe vom Verein");
    await expect(card(page, late)).toHaveClass(/bg-amber/);
    expect(api.calls("GET", `/appointment/date/${day}`)[0].headers.authorization).toBe("Bearer e2e-token");
  });

  test("sets an appointment active and done", async ({ page, api }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await card(page, erika).getByRole("button", { name: t("active") }).click();
    await expect(card(page, erika)).toHaveClass(/bg-light-green/);
    await card(page, erika).getByRole("button", { name: t("done") }).click();
    await expect(card(page, erika)).toHaveClass(/bg-grey/);
    expect(api.calls("PATCH", `/appointment/${erika.appointmentId}`).map((c) => c.body)).toEqual([
      { state: "ACTIVE" },
      { state: "DONE" },
    ]);
  });

  test("opens details and updates the customer", async ({ page, api }) => {
    await page.goto(`/de/appointments?date=${day}`);
    await card(page, erika).getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(`/de/appointments/${erika.appointmentId}$`));
    await expect(page.getByRole("heading", { name: t("appointment.details") })).toBeVisible();

    const lastName = field(page, t("lastName")).first();
    await expect(lastName).toHaveValue("Mustermann");
    await lastName.fill("Musterfrau");
    await page.getByRole("button", { name: t("update"), exact: true }).click();

    await expect(page.locator(".v-snackbar__content")).toContainText(t("appointment.update.successful"));
    const put = api.lastBody("PUT", "/appointment");
    expect(put.appointmentId).toBe(erika.appointmentId);
    expect(put.customer.lastName).toBe("Musterfrau");

    await page.getByRole("button", { name: t("appointment.overview.back") }).click();
    await expect(page).toHaveURL(new RegExp(`/de/appointments\\?date=${day}$`));
    await expect(card(page, erika)).toContainText("Musterfrau");
  });

  test("deletes an appointment after confirmation", async ({ page, api }) => {
    await page.goto(`/de/appointments/${john.appointmentId}`);
    await page.getByRole("button", { name: t("appointment.delete.message") }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(t("appointment.delete.question"));
    await dialog.getByRole("button", { name: t("delete") }).click();
    await expect(page).toHaveURL(new RegExp(`/de/appointments\\?date=${day}$`));
    expect(api.calls("DELETE", `/appointment/${john.appointmentId}`)).toHaveLength(1);
    await expect(card(page, john)).toHaveCount(0);
    await expect(card(page, erika)).toBeVisible();
  });

  test("cancelling the delete dialog keeps the appointment", async ({ page, api }) => {
    await page.goto(`/de/appointments/${john.appointmentId}`);
    await page.getByRole("button", { name: t("appointment.delete.message") }).click();
    await page.getByRole("dialog").getByRole("button", { name: t("cancel") }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(api.calls("DELETE", /^\/appointment\//)).toHaveLength(0);
  });

  test("admin booking skips jumper details and email confirmation", async ({ page, api }) => {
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
    await expect(booking.confirmationForm.getByLabel(t("jumpregulations.accept"))).toHaveCount(0);
    await booking.confirmationForm.getByRole("button", { name: t("book"), exact: true }).click();

    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    await expect(page.getByText(t("appointment.booking.success"))).toBeVisible();
    await expect(page.getByText(t("almostdone"))).toHaveCount(0);

    const post = api.calls("POST", "/appointment/admin")[0];
    expect(post.headers.authorization).toBe("Bearer e2e-token");
    expect(post.body).toMatchObject({ tandem: 1, note: "Telefonbuchung", customer: { ...customer, jumpers: [] } });
    expect(api.calls("POST", "/appointment")).toHaveLength(0);
  });
});
