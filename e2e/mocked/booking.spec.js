import { DateTime } from "luxon";
import { test, expect } from "../support/fixtures.js";
import { t, vSelect } from "../support/ui.js";
import { BookingPage, customer, jumpers } from "../support/booking.js";
import { bookingDay, isoDate, ZONE } from "../support/data.js";

test.describe("customer booking", () => {
  let booking;
  test.beforeEach(async ({ page }) => {
    booking = new BookingPage(page);
  });

  test("books a tandem with video end to end", async ({ page, api }) => {
    await booking.goto();
    await booking.choose({ tandem: 1, picOrVid: 1 });
    await booking.search();

    expect(api.calls("GET", "/appointment/slots")[0].query).toEqual({
      tandem: "1", picOrVid: "1", picAndVid: "0", handcam: "0",
    });

    await booking.pickSlot("11:30");
    await expect(booking.customerForm).toContainText("11:30");
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();

    // the confirmation step shows a summary of what is being booked
    await expect(booking.confirmationForm).toContainText(`${customer.firstName} ${customer.lastName}`);
    await expect(booking.confirmationForm).toContainText(customer.email);

    await booking.acceptTermsAndBook();

    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    const post = api.calls("POST", "/appointment")[0];
    expect(post.headers["accept-language"]).toBe("de");
    expect(post.body).toMatchObject({
      tandem: 1,
      picOrVid: 1,
      picAndVid: 0,
      handcam: 0,
      customer: {
        ...customer,
        jumpers: [{ firstName: jumpers[0].firstName, lastName: jumpers[0].lastName, dateOfBirth: jumpers[0].dateOfBirth }],
      },
    });
    const expected = DateTime.fromISO(`${isoDate(bookingDay())}T11:30`, { zone: ZONE });
    expect(DateTime.fromISO(post.body.date).toMillis()).toBe(expected.toMillis());

    // a customer booking needs email confirmation: "almost done" (not "booking successful")
    await expect(page.getByText(t("almostdone"))).toBeVisible();
    await expect(page.getByText(t("appointment.booking.success"))).toHaveCount(0);
  });

  test("two tandems need two jumper forms", async ({ page, api }) => {
    await booking.goto();
    await booking.choose({ tandem: 2 });
    await booking.search();
    await booking.pickSlot();
    await expect(booking.customerForm.getByRole("heading", { name: "Springer*in 1", exact: true })).toBeVisible();
    await expect(booking.customerForm.getByRole("heading", { name: "Springer*in 2", exact: true })).toBeVisible();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.fillJumper(2);
    await booking.continue();
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    expect(api.lastBody("POST", "/appointment").customer.jumpers.map((j) => j.firstName)).toEqual(["Max", "Mia"]);
  });

  test("more videos than tandems is rejected before searching", async ({ page, api }) => {
    await booking.goto();
    await booking.choose({ tandem: 1, picOrVid: 2 });
    await expect(vSelect(booking.searchForm, t("picOrVid.count"))).toContainText(t("rules.moreVideoThanTandemBookings"));
    await booking.search();
    await expect(booking.slotsPanel).toHaveCount(0);
    expect(api.calls("GET", "/appointment/slots")).toHaveLength(0);
  });

  test("shows a hint when no slots are free", async ({ page, api }) => {
    api.setSlots([]);
    await booking.goto();
    await booking.search();
    await expect(booking.slotsPanel.getByRole("alert")).toContainText(t("slot.noFreeFound"));
  });

  test("customer and jumper data are required", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.customerForm.getByRole("button", { name: t("continue") }).click();
    await expect(booking.customerForm).toContainText(t("rules.fieldHasToBeFilled"));
    await expect(booking.customerForm).toContainText(t("rules.emailNeeded"));
    await expect(booking.customerForm).toContainText(t("rules.dateOfBirthNeeded"));
    await expect(booking.confirmationForm).toHaveCount(0);
  });

  test("terms must be accepted before booking", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.confirmationForm.getByRole("button", { name: t("book"), exact: true }).click();
    await expect(booking.confirmationForm).toContainText(t("rules.acceptRegulations"));
    await expect(booking.confirmationForm).toContainText(t("rules.privacyPolicy"));
    expect(api.calls("POST", "/appointment")).toHaveLength(0);
  });

  test("going back keeps the entered data", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.confirmationForm.getByRole("button", { name: t("back") }).click();
    await expect(booking.customerField(t("firstName"))).toHaveValue(customer.firstName);
    await expect(booking.customerField(t("email.email"))).toHaveValue(customer.email);
    await expect(booking.jumperForm(1).getByLabel(t("dateOfBirth"), { exact: true })).toHaveValue("15.05.1990");

    // back to the slot list, pick another time, data still there
    await booking.customerForm.getByRole("button", { name: t("back") }).click();
    await booking.pickSlot("11:30");
    await expect(booking.customerField(t("lastName"))).toHaveValue(customer.lastName);
  });

  test("reset starts over with an empty form", async ({ page, api }) => {
    await booking.goto();
    for (const name of ["First", "Second"]) {
      await booking.search();
      await booking.pickSlot();
      await expect(booking.customerField(t("firstName"))).toHaveValue("");
      await booking.customerField(t("firstName")).fill(name);
      await booking.searchForm.getByRole("button", { name: t("reset") }).click();
      await expect(booking.customerForm).toHaveCount(0);
    }
    await booking.search();
    await booking.pickSlot();
    await expect(booking.customerField(t("firstName"))).toHaveValue("");
  });

  test("a failed booking shows an error page", async ({ page, api }) => {
    api.fail("POST /appointment", 400, "Slot no longer available");
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    await expect(page.getByRole("alert")).toContainText(t("error.occurred"));
  });

  test("books with an international zip code", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer({ ...customer, zip: "SW1A 1AA", city: "London" });
    await booking.fillJumper(1);
    await booking.continue();
    // the review step shows zip and city
    await expect(booking.confirmationForm).toContainText("SW1A 1AA London");
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    expect(api.lastBody("POST", "/appointment").customer).toMatchObject({ zip: "SW1A 1AA", city: "London" });
  });

  test("rejects an invalid zip code", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer({ ...customer, zip: "x" });
    await booking.fillJumper(1);
    await booking.customerForm.getByRole("button", { name: t("continue") }).click();
    await expect(booking.customerForm).toContainText(t("rules.zipValid"));
    await expect(booking.confirmationForm).toHaveCount(0);
  });

  test("customers can book at most 4 tandems online", async ({ page, api }) => {
    await booking.goto();
    await vSelect(booking.searchForm, t("tandem.count")).locator(".v-field").click();
    await expect(page.locator(".v-overlay--active .v-list-item")).toHaveText(["1", "2", "3", "4"]);
  });

  test("the dropzone phone number is a tappable link", async ({ page, api }) => {
    await booking.goto();
    const mobile = api.state.commonSettings.dropzone.mobile;
    await expect(page.getByRole("link", { name: mobile })).toHaveAttribute("href", `tel:${mobile.replace(/[^\d+]/g, "")}`);
  });

  test("books in English", async ({ page, api }) => {
    booking = new BookingPage(page, "en");
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await expect(booking.customerForm.getByRole("heading", { name: "Jumper 1", exact: true })).toBeVisible();
    await expect(booking.customerForm.getByText("Springer")).toHaveCount(0);
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/en\/appointment\/confirm/);
    expect(api.calls("POST", "/appointment")[0].headers["accept-language"]).toBe("en");
    await expect(page.getByText(t("almostdone", {}, "en"))).toBeVisible();
  });
});
