/**
 * Vuetify testing utilities
 *
 * Note: Vuetify is automatically configured in mountHelper.js
 * These utilities help with common Vuetify testing scenarios
 */

/**
 * Find a Vuetify button by its text content
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} text - Button text to find
 * @returns {DOMWrapper|undefined} Button wrapper or undefined
 */
export function findButtonByText(wrapper, text) {
  const buttons = wrapper.findAllComponents({ name: "VBtn" });
  return buttons.find((btn) => btn.text().includes(text));
}

/**
 * Find a Vuetify text field by its label
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} label - Field label to find
 * @returns {DOMWrapper|undefined} Text field wrapper or undefined
 */
export function findTextFieldByLabel(wrapper, label) {
  const fields = wrapper.findAllComponents({ name: "VTextField" });
  return fields.find((field) => field.props("label") === label);
}

/**
 * Find a Vuetify select by its label
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} label - Select label to find
 * @returns {DOMWrapper|undefined} Select wrapper or undefined
 */
export function findSelectByLabel(wrapper, label) {
  const selects = wrapper.findAllComponents({ name: "VSelect" });
  return selects.find((select) => select.props("label") === label);
}

/**
 * Find a Vuetify checkbox by its label
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} label - Checkbox label to find
 * @returns {DOMWrapper|undefined} Checkbox wrapper or undefined
 */
export function findCheckboxByLabel(wrapper, label) {
  const checkboxes = wrapper.findAllComponents({ name: "VCheckbox" });
  return checkboxes.find((cb) => cb.props("label") === label);
}

/**
 * Check if a Vuetify dialog is visible
 * @param {VueWrapper} wrapper - Component wrapper
 * @returns {boolean} True if dialog is visible
 */
export function isDialogVisible(wrapper) {
  const dialog = wrapper.findComponent({ name: "VDialog" });
  return dialog.exists() && dialog.props("modelValue") === true;
}

/**
 * Check if a Vuetify snackbar is visible
 * @param {VueWrapper} wrapper - Component wrapper
 * @returns {boolean} True if snackbar is visible
 */
export function isSnackbarVisible(wrapper) {
  const snackbar = wrapper.findComponent({ name: "VSnackbar" });
  return snackbar.exists() && snackbar.props("modelValue") === true;
}

/**
 * Get the snackbar message text
 * @param {VueWrapper} wrapper - Component wrapper
 * @returns {string} Snackbar text content
 */
export function getSnackbarText(wrapper) {
  const snackbar = wrapper.findComponent({ name: "VSnackbar" });
  return snackbar.exists() ? snackbar.text() : "";
}

/**
 * Simulate clicking a Vuetify button
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} buttonText - Text of button to click
 * @returns {Promise<void>}
 */
export async function clickButton(wrapper, buttonText) {
  const button = findButtonByText(wrapper, buttonText);
  if (button) {
    await button.trigger("click");
    await wrapper.vm.$nextTick();
  }
}

/**
 * Set a Vuetify text field value
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} label - Field label
 * @param {string} value - Value to set
 * @returns {Promise<void>}
 */
export async function setTextField(wrapper, label, value) {
  const field = findTextFieldByLabel(wrapper, label);
  if (field) {
    await field.setValue(value);
    await wrapper.vm.$nextTick();
  }
}

/**
 * Set a Vuetify select value
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} label - Select label
 * @param {any} value - Value to set
 * @returns {Promise<void>}
 */
export async function setSelect(wrapper, label, value) {
  const select = findSelectByLabel(wrapper, label);
  if (select) {
    await select.setValue(value);
    await wrapper.vm.$nextTick();
  }
}

/**
 * Toggle a Vuetify checkbox
 * @param {VueWrapper} wrapper - Component wrapper
 * @param {string} label - Checkbox label
 * @returns {Promise<void>}
 */
export async function toggleCheckbox(wrapper, label) {
  const checkbox = findCheckboxByLabel(wrapper, label);
  if (checkbox) {
    await checkbox.setValue(!checkbox.props("modelValue"));
    await wrapper.vm.$nextTick();
  }
}
