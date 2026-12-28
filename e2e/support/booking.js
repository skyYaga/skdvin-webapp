/**
 * Page helpers for the public booking flow on /:lang/home (BookAppointment.vue):
 * a 4-step stepper (selection, date, details, review). Steps that were shown
 * stay in the DOM (hidden), so check visibility rather than existence.
 */
import { expect } from "@playwright/test";
import { field, selectOption, t as translate } from "./ui.js";

const escapeRegExp = (text) =>
  text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

export const customer = {
  firstName: "Max",
  lastName: "Mustermann",
  tel: "0170 1234567",
  email: "max@e2e.example",
  zip: "12345",
  city: "Berlin",
};

export const jumpers = [
  { firstName: "Max", lastName: "Mustermann", dateOfBirth: "1990-05-15" },
  { firstName: "Mia", lastName: "Musterfrau", dateOfBirth: "1985-11-03" },
];

export class BookingPage {
  constructor(page, lang = "de") {
    this.page = page;
    this.lang = lang;
    const t = (this.t = (key, params) => translate(key, params, lang));
    this.stepper = page.locator(".booking-stepper");
    this.searchForm = page.locator("#bookingSelection");
    this.slotsPanel = page.locator("#availableSlotsPanel");
    this.customerForm = page.locator("#customerDataForm");
    this.confirmationForm = page.locator("#confirmationForm");
  }

  async goto() {
    await this.page.goto(`/${this.lang}/home`);
    await expect(this.searchForm).toBeVisible();
  }

  async choose({ tandem, picOrVid, handcam } = {}) {
    if (tandem !== undefined)
      await selectOption(
        this.page,
        this.searchForm,
        this.t("tandem.count"),
        tandem,
      );
    if (picOrVid !== undefined)
      await selectOption(
        this.page,
        this.searchForm,
        this.t("picOrVid.count"),
        picOrVid,
      );
    if (handcam !== undefined)
      await selectOption(
        this.page,
        this.searchForm,
        this.t("handcam.count"),
        handcam,
      );
  }

  async search() {
    await this.searchForm
      .getByRole("button", { name: this.t("booking.searchSlots") })
      .click();
  }

  /** Click the first `time` button in the slot list (times are grouped by day). */
  async pickSlot(time = "10:00") {
    await expect(this.slotsPanel).toBeVisible();
    await this.slotsPanel
      .getByRole("button", { name: time, exact: true })
      .first()
      .click();
    await expect(this.customerForm).toBeVisible();
  }

  /**
   * Jump back to an earlier step via the stepper header. Completed steps show
   * a check icon instead of the number, on phones only "1. Title" as label.
   */
  async goToStep(key) {
    const title = escapeRegExp(this.t("booking.steps." + key));
    const name = new RegExp(String.raw`^(\d\.?\s*)?` + title + "$");
    await this.stepper
      .locator(".v-stepper-header")
      .getByRole("button", { name })
      .click();
  }

  customerField(label) {
    return field(this.customerForm, label).first();
  }

  async fillCustomer(c = customer) {
    await this.customerField(this.t("firstName")).fill(c.firstName);
    await this.customerField(this.t("lastName")).fill(c.lastName);
    await this.customerField(this.t("tel")).fill(c.tel);
    await this.customerField(this.t("email.email")).fill(c.email);
    await this.customerField(this.t("zip")).fill(c.zip);
    await this.customerField(this.t("city")).fill(c.city);
  }

  jumperForm(num) {
    return this.customerForm.locator(".jumper-details").filter({
      has: this.page.locator("h3", {
        hasText: new RegExp(
          `^${this.t("jumperHeading", { num }).replace("*", "\\*")}$`,
        ),
      }),
    });
  }

  async fillJumper(num, j = jumpers[num - 1]) {
    const form = this.jumperForm(num);
    await field(form, this.t("firstName")).fill(j.firstName);
    await field(form, this.t("lastName")).fill(j.lastName);
    // native <input type="date"> takes an ISO date
    await field(form, this.t("dateOfBirth")).fill(j.dateOfBirth);
    await form.getByLabel(this.t("weightMax90")).check();
    await form.getByLabel(this.t("sizeMax190")).check();
  }

  async continue() {
    await this.customerForm
      .getByRole("button", { name: this.t("continue") })
      .click();
    await expect(this.confirmationForm).toBeVisible();
  }

  async acceptTermsAndBook() {
    // Wait for the step transition to finish: a check() during it can be lost
    await expect(
      this.confirmationForm.getByRole("button", {
        name: this.t("book"),
        exact: true,
      }),
    ).toBeVisible();
    await this.confirmationForm
      .getByLabel(this.t("jumpregulations.accept"))
      .check();
    // the privacy label is split around a link, so address it by position
    await this.confirmationForm.getByRole("checkbox").nth(1).check();
    await this.confirmationForm
      .getByRole("button", { name: this.t("book"), exact: true })
      .click();
  }
}
