import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const messages = {
  de: require("../../src/locales/de.json"),
  en: require("../../src/locales/en.json"),
};

/** Look up a vue-i18n message, e.g. t("tandem.book"). Supports {named} params. */
export function t(key, params = {}, lang = "de") {
  const value = key
    .split(".")
    .reduce((o, k) => (o == null ? o : o[k]), messages[lang]);
  if (typeof value !== "string")
    throw new Error(`missing i18n key ${lang}:${key}`);
  return value.replace(/\{(\w+)\}/g, (_, p) =>
    p in params ? params[p] : `{${p}}`,
  );
}

/** Pick `value` in the Vuetify v-select labelled `label` (inside `scope`). */
export async function selectOption(page, scope, label, value) {
  await vSelect(scope, label).locator(".v-field").click();
  await page
    .locator(".v-overlay--active .v-list-item")
    .filter({ has: page.getByText(String(value), { exact: true }) })
    .click();
  await page
    .locator(".v-overlay--active .v-list")
    .waitFor({ state: "detached" });
}

/** The Vuetify v-select whose label is exactly `label`. */
export function vSelect(scope, label) {
  return scope
    .locator(".v-select")
    .filter({
      has: pageOf(scope).locator("label.v-label", {
        hasText: new RegExp(`^${escapeRe(label)}$`),
      }),
    })
    .first();
}

const pageOf = (scope) =>
  typeof scope.goto === "function" ? scope : scope.page();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The Vuetify v-text-field labelled `label` (exact label match). */
export function field(scope, label) {
  return scope.getByLabel(label, { exact: true });
}

/**
 * Open the Vuetify date-of-birth picker behind `input` and pick an ISO date.
 * The picker opens in year view (JumperDetailsForm switches to it).
 */
export async function pickBirthDate(page, input, iso) {
  const [year, month, day] = iso.split("-").map(Number);
  await input.click();
  const picker = page.locator(".v-overlay--active .v-date-picker");
  await picker
    .locator(".v-date-picker-years__content")
    .getByText(String(year), { exact: true })
    .click();
  // After choosing a year Vuetify shows the month grid of the current month.
  // Navigate to the wanted month via the month list.
  await picker.getByTestId("month-btn").click();
  await picker
    .locator(".v-date-picker-months__content .v-btn")
    .nth(month - 1)
    .click();
  await picker
    .locator(
      ".v-date-picker-month__day:not(.v-date-picker-month__day--adjacent)",
    )
    .getByText(String(day), { exact: true })
    .click();
}

/**
 * The day button of a Vuetify v-date-picker calendar, by ISO date. Vuetify 4
 * puts data-v-date and the event dots (.v-date-picker-month__events) on the
 * button inside the day cell.
 */
export function calendarDay(scope, iso) {
  return scope.locator(`.v-date-picker-month__day-btn[data-v-date="${iso}"]`);
}
