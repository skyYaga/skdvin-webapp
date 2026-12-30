import { DateTime } from "luxon";
import { test, expect } from "../support/fixtures.js";
import { field, t, vSelect } from "../support/ui.js";
import { BookingPage, customer, jumpers } from "../support/booking.js";
import { bookingDay, commonSettings, isoDate, ZONE } from "../support/data.js";

test.describe("customer booking", () => {
  let booking;
  test.beforeEach(async ({ page }) => {
    booking = new BookingPage(page);
  });

  test("books a tandem with video end to end", async ({ page, api }) => {
    await booking.goto();
    await booking.choose({ tandem: 1, picOrVid: 1 });
    await booking.search();

    // Poll: the request is recorded a moment after the click
    await expect
      .poll(() => api.calls("GET", "/appointment/slots")[0]?.query)
      .toEqual({
        tandem: "1",
        picOrVid: "1",
        picAndVid: "0",
        handcam: "0",
      });

    await booking.pickSlot("11:30");
    await expect(booking.customerForm).toContainText("11:30");
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();

    // the confirmation step shows a summary of what is being booked
    await expect(booking.confirmationForm).toContainText(
      `${customer.firstName} ${customer.lastName}`,
    );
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
        jumpers: [
          {
            firstName: jumpers[0].firstName,
            lastName: jumpers[0].lastName,
            dateOfBirth: jumpers[0].dateOfBirth,
          },
        ],
      },
    });
    const expected = DateTime.fromISO(`${isoDate(bookingDay())}T11:30`, {
      zone: ZONE,
    });
    expect(DateTime.fromISO(post.body.date).toMillis()).toBe(
      expected.toMillis(),
    );

    // a customer booking needs email confirmation: "almost done" (not "booking successful")
    await expect(page.getByText(t("almostdone"))).toBeVisible();
    await expect(page.getByText(t("appointment.booking.success"))).toHaveCount(
      0,
    );
  });

  test("forwards to the dropzone's thank-you page when one is set", async ({
    page,
    api,
  }) => {
    const thankYou = "https://dz.e2e.example/danke";
    api.setCommonSettings({
      dropzone: { ...commonSettings().dropzone, bookingSuccessUrl: thankYou },
    });
    await page.route(`${thankYou}**`, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: "<h1>Danke</h1>",
      }),
    );
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.acceptTermsAndBook();

    await expect(page).toHaveURL(thankYou);
    await expect(page.getByRole("heading", { name: "Danke" })).toBeVisible();
    expect(api.calls("POST", "/appointment")).toHaveLength(1);
  });

  test("ignores a thank-you URL that isn't http(s)", async ({ page, api }) => {
    api.setCommonSettings({
      dropzone: {
        ...commonSettings().dropzone,
        bookingSuccessUrl: "javascript:alert(1)",
      },
    });
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.acceptTermsAndBook();

    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    await expect(page.getByText(t("almostdone"))).toBeVisible();
  });

  test("two tandems need two jumper forms", async ({ page, api }) => {
    await booking.goto();
    await booking.choose({ tandem: 2 });
    await booking.search();
    await booking.pickSlot();
    await expect(
      booking.customerForm.getByRole("heading", {
        name: "Springer*in 1",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      booking.customerForm.getByRole("heading", {
        name: "Springer*in 2",
        exact: true,
      }),
    ).toBeVisible();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.fillJumper(2);
    await booking.continue();
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    expect(
      api
        .lastBody("POST", "/appointment")
        .customer.jumpers.map((j) => j.firstName),
    ).toEqual(["Max", "Mia"]);
  });

  test("more videos than tandems is rejected before searching", async ({
    page,
    api,
  }) => {
    await booking.goto();
    await booking.choose({ tandem: 1, picOrVid: 2 });
    await expect(
      vSelect(booking.searchForm, t("picOrVid.count")),
    ).toContainText(t("rules.moreVideoThanTandemBookings"));
    await booking.search();
    await expect(booking.slotsPanel).toBeHidden();
    expect(api.calls("GET", "/appointment/slots")).toHaveLength(0);
  });

  test("shows a hint when no slots are free", async ({ page, api }) => {
    api.setSlots([]);
    await booking.goto();
    await booking.search();
    await expect(booking.slotsPanel.getByRole("alert")).toContainText(
      t("slot.noFreeFound"),
    );
  });

  test("customer and jumper data are required", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.customerForm
      .getByRole("button", { name: t("continue") })
      .click();
    await expect(booking.customerForm).toContainText(
      t("rules.fieldHasToBeFilled"),
    );
    await expect(booking.customerForm).toContainText(t("rules.emailNeeded"));
    await expect(booking.customerForm).toContainText(
      t("rules.dateOfBirthNeeded"),
    );
    await expect(booking.confirmationForm).toBeHidden();
  });

  test("terms must be accepted before booking", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.confirmationForm
      .getByRole("button", { name: t("book"), exact: true })
      .click();
    await expect(booking.confirmationForm).toContainText(
      t("rules.acceptRegulations"),
    );
    await expect(booking.confirmationForm).toContainText(
      t("rules.privacyPolicy"),
    );
    expect(api.calls("POST", "/appointment")).toHaveLength(0);
  });

  test("going back keeps the entered data", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.confirmationForm
      .getByRole("button", { name: t("back") })
      .click();
    await expect(booking.customerField(t("firstName"))).toHaveValue(
      customer.firstName,
    );
    await expect(booking.customerField(t("email.email"))).toHaveValue(
      customer.email,
    );
    await expect(
      booking.jumperForm(1).getByLabel(t("dateOfBirth"), { exact: true }),
    ).toHaveValue("1990-05-15");

    // back to the slot list, pick another time, data still there
    await booking.customerForm.getByRole("button", { name: t("back") }).click();
    await booking.pickSlot("11:30");
    await expect(booking.customerField(t("lastName"))).toHaveValue(
      customer.lastName,
    );
  });

  test("reset starts over with an empty form", async ({ page, api }) => {
    await booking.goto();
    for (const name of ["First", "Second"]) {
      await booking.search();
      await booking.pickSlot();
      await expect(booking.customerField(t("firstName"))).toHaveValue("");
      await booking.customerField(t("firstName")).fill(name);
      await booking.goToStep("selection");
      await booking.searchForm
        .getByRole("button", { name: t("booking.startOver") })
        .click();
      await expect(booking.searchForm).toBeVisible();
      await expect(booking.customerForm).toBeHidden();
    }
    await booking.search();
    await booking.pickSlot();
    await expect(booking.customerField(t("firstName"))).toHaveValue("");
  });

  test("a failed booking shows the reason and keeps the entered data", async ({
    page,
    api,
  }) => {
    api.fail("POST /appointment", 400, "Slot no longer available");
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.acceptTermsAndBook();
    const alert = booking.confirmationForm
      .locator(".v-alert")
      .filter({ hasText: t("booking.failed") });
    await expect(alert).toContainText("Slot no longer available");
    await expect(page).toHaveURL(/\/de\/home$/);
    // pick another time and book again without re-entering anything
    api.overrides.clear();
    await booking.goToStep("date");
    await booking.pickSlot("11:30");
    await expect(booking.customerField(t("email.email"))).toHaveValue(
      customer.email,
    );
    await booking.continue();
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
  });

  test("books with an international zip code", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer({
      ...customer,
      zip: "SW1A 1AA",
      city: "London",
    });
    await booking.fillJumper(1);
    await booking.continue();
    // the review step shows zip and city
    await expect(booking.confirmationForm).toContainText("SW1A 1AA London");
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
    expect(api.lastBody("POST", "/appointment").customer).toMatchObject({
      zip: "SW1A 1AA",
      city: "London",
    });
  });

  test("rejects an invalid zip code", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer({ ...customer, zip: "x" });
    await booking.fillJumper(1);
    await booking.customerForm
      .getByRole("button", { name: t("continue") })
      .click();
    await expect(booking.customerForm).toContainText(t("rules.zipValid"));
    await expect(booking.confirmationForm).toBeHidden();
  });

  test("customers can book at most 4 tandems online", async ({ page, api }) => {
    await booking.goto();
    await vSelect(booking.searchForm, t("tandem.count"))
      .locator(".v-field")
      .click();
    await expect(page.locator(".v-overlay--active .v-list-item")).toHaveText([
      "1",
      "2",
      "3",
      "4",
    ]);
  });

  test("the dropzone phone number is a tappable link", async ({
    page,
    api,
  }) => {
    await booking.goto();
    const mobile = api.state.commonSettings.dropzone.mobile;
    await expect(page.getByRole("link", { name: mobile })).toHaveAttribute(
      "href",
      `tel:${mobile.replace(/[^\d+]/g, "")}`,
    );
  });

  test("books in English", async ({ page, api }) => {
    booking = new BookingPage(page, "en");
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await expect(
      booking.customerForm.getByRole("heading", {
        name: "Jumper 1",
        exact: true,
      }),
    ).toBeVisible();
    await expect(booking.customerForm.getByText("Springer")).toHaveCount(0);
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/en\/appointment\/confirm/);
    expect(
      api.calls("POST", "/appointment")[0].headers["accept-language"],
    ).toBe("en");
    await expect(page.getByText(t("almostdone", {}, "en"))).toBeVisible();
  });
});

test.describe("booking stepper", () => {
  let booking;
  test.beforeEach(async ({ page }) => {
    booking = new BookingPage(page);
  });

  test("shows the requirements before a date is picked", async ({
    page,
    api,
  }) => {
    await booking.goto();
    const box = booking.searchForm.locator(".booking-requirements");
    await expect(
      box.getByRole("heading", { name: t("requirements.title") }),
    ).toBeVisible();
    for (const key of ["height", "weight", "age", "time"])
      await expect(box).toContainText(t(`requirements.${key}`));
  });

  test("moves focus to each step's heading", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await expect(
      booking.slotsPanel.getByRole("heading", { level: 2 }),
    ).toBeFocused();
    // fixture: one day with 10:00 and 11:30
    await expect(booking.slotsPanel.locator("[aria-live]")).toHaveText(
      t("booking.slotsFound").split("|")[1].trim().replace("{count}", "2"),
    );
    await booking.pickSlot();
    await expect(
      booking.customerForm.getByRole("heading", { level: 2 }),
    ).toBeFocused();
  });

  test("step content is never shifted sideways by the focus move", async ({
    page,
    api,
  }) => {
    // focusing the heading during the slide transition used to scroll the
    // overflow-hidden v-window horizontally, cutting off the left edge
    const notShifted = async () => {
      await expect(page.locator(".booking-stepper .v-window")).toHaveJSProperty(
        "scrollLeft",
        0,
      );
      await expect(
        page.locator(".booking-stepper .v-window__container"),
      ).toHaveJSProperty("scrollLeft", 0);
    };
    await booking.goto();
    await booking.search();
    await notShifted();
    await booking.pickSlot();
    await notShifted();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await notShifted();
    await booking.goToStep("details");
    await notShifted();
    await booking.goToStep("selection");
    await notShifted();
    await expect(
      booking.searchForm.getByRole("heading", { level: 2 }),
    ).toBeInViewport();
  });

  test("the details form shows no errors before the user interacts", async ({
    page,
    api,
  }) => {
    await booking.goto();
    await booking.choose({ tandem: 2 });
    await booking.search();
    await booking.pickSlot();
    await expect(booking.jumperForm(2)).toBeVisible();
    await expect(booking.customerForm.locator(".v-input--error")).toHaveCount(
      0,
    );
    // errors do show once the user tries to continue
    await booking.customerForm
      .getByRole("button", { name: t("continue") })
      .click();
    await expect(
      booking.jumperForm(1).locator(".v-input--error").first(),
    ).toBeVisible();
  });

  test("marks the chosen time and keeps it when going back", async ({
    page,
    api,
  }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot("11:30");
    await booking.goToStep("date");
    const chosen = booking.slotsPanel
      .getByRole("button", { name: "11:30", exact: true })
      .first();
    await expect(chosen).toHaveAttribute("aria-pressed", "true");
    await expect(
      booking.slotsPanel
        .getByRole("button", { name: "10:00", exact: true })
        .first(),
    ).toHaveAttribute("aria-pressed", "false");
  });

  test("edit links on the review step jump back to the right step", async ({
    page,
    api,
  }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await expect(booking.confirmationForm).toContainText(t("booking.services"));

    await booking.confirmationForm
      .getByRole("button", {
        name: `${t("booking.edit")}: ${t("contactData")}`,
      })
      .click();
    await expect(booking.customerForm).toBeVisible();
    await expect(booking.customerField(t("firstName"))).toHaveValue(
      customer.firstName,
    );
    await booking.continue();

    await booking.confirmationForm
      .getByRole("button", {
        name: `${t("booking.edit")}: ${t("appointment.appointment")}`,
      })
      .click();
    await expect(booking.slotsPanel).toBeVisible();

    await booking.goToStep("details");
    await booking.continue();
    await booking.confirmationForm
      .getByRole("button", {
        name: `${t("booking.edit")}: ${t("booking.services")}`,
      })
      .click();
    await expect(booking.searchForm).toBeVisible();
  });

  test("changing the selection searches again and keeps the contact data", async ({
    page,
    api,
  }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.goToStep("selection");
    await expect(booking.searchForm).toContainText(
      t("booking.selectionChanged"),
    );
    await booking.choose({ tandem: 2 });
    await booking.search();
    // the previously chosen time is no longer selected
    await expect(
      booking.slotsPanel.getByRole("button", { pressed: true }),
    ).toHaveCount(0);
    await booking.pickSlot();
    await expect(booking.customerField(t("email.email"))).toHaveValue(
      customer.email,
    );
    await expect(booking.jumperForm(2)).toBeVisible();
    expect(api.calls("GET", "/appointment/slots").at(-1).query.tandem).toBe(
      "2",
    );
  });

  test("date of birth: minimum age 14, minors get the parental consent hint", async ({
    page,
    api,
  }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    const dob = field(booking.jumperForm(1), t("dateOfBirth"));
    const isoYearsAgo = (years) =>
      DateTime.now().minus({ years, days: 1 }).toISODate();

    await dob.fill(isoYearsAgo(10));
    await dob.blur();
    await expect(booking.jumperForm(1)).toContainText(t("rules.minAge14"));

    await dob.fill(isoYearsAgo(16));
    await dob.blur();
    await expect(booking.jumperForm(1)).not.toContainText(t("rules.minAge14"));
    await expect(booking.jumperForm(1).locator(".v-alert")).toContainText(
      t("minors"),
    );

    await dob.fill(isoYearsAgo(30));
    await expect(booking.jumperForm(1).locator(".v-alert")).toHaveCount(0);
  });

  test("the result page explains the next steps", async ({ page, api }) => {
    await booking.goto();
    await booking.search();
    await booking.pickSlot();
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await expect(booking.confirmationForm).toContainText(
      t("booking.emailHint"),
    );
    await booking.acceptTermsAndBook();
    await expect(
      page.getByRole("heading", { level: 1, name: t("almostdone") }),
    ).toBeFocused();
    await expect(page.getByText(t("result.spamHint"))).toBeVisible();
    await page.getByRole("link", { name: t("result.toHome") }).click();
    await expect(page).toHaveURL(/\/de\/home$/);
  });
});

test.describe("booking on a phone", () => {
  test.use({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
  });

  test("books end to end at 375 px", async ({ page, api }) => {
    const booking = new BookingPage(page);
    await booking.goto();
    await booking.choose({ tandem: 1 });
    await booking.search();
    await booking.pickSlot("11:30");
    // the chosen date is fully visible (not cut off)
    const selected = booking.customerForm.getByText(/11:30/).first();
    await expect(selected).toBeVisible();
    expect(
      await selected.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    await booking.fillCustomer();
    await booking.fillJumper(1);
    await booking.continue();
    await booking.acceptTermsAndBook();
    await expect(page).toHaveURL(/\/de\/appointment\/confirm/);
  });
});

test.describe("booking requirements box", () => {
  // 375: phone; 1024: md since Vuetify 4 (narrower column); 1280: lg
  for (const width of [375, 1024, 1280]) {
    test(`long words stay inside the box at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await new BookingPage(page).goto();
      const box = page.locator(".booking-requirements");
      await expect(box).toBeVisible();
      const right =
        (await box.boundingBox()).x + (await box.boundingBox()).width;
      for (const item of await box.locator("li span").all()) {
        const b = await item.boundingBox();
        expect(b.x + b.width).toBeLessThanOrEqual(right);
        expect(
          await item.evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);
      }
    });
  }
});
