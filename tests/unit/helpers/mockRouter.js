/**
 * Mock router utilities for testing Vue Router functionality
 */

/**
 * Create a mock $route object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock $route object
 */
export function createMockRoute(overrides = {}) {
  return {
    path: "/",
    name: null,
    params: {},
    query: {},
    hash: "",
    fullPath: "/",
    matched: [],
    meta: {},
    redirectedFrom: undefined,
    ...overrides,
  };
}

/**
 * Preset: Appointment details route
 * @param {number} id - Appointment ID
 */
export function mockAppointmentDetailsRoute(id = 1) {
  return createMockRoute({
    path: `/de/appointments/${id}`,
    name: "appointment-details",
    params: { id, lang: "de" },
  });
}

/**
 * Preset: Appointments list route with date query
 * @param {string} date - Date in YYYY-MM-DD format
 */
export function mockAppointmentsRoute(date = "2026-03-01") {
  return createMockRoute({
    path: "/de/appointments",
    name: "appointments",
    query: { date },
    params: { lang: "de" },
  });
}

/**
 * Preset: Jumpdays route with date query
 * @param {string} date - Date in YYYY-MM-DD format
 */
export function mockJumpdaysRoute(date = "2026-03-01") {
  return createMockRoute({
    path: "/de/jumpdays",
    name: "jumpdays",
    query: { date },
    params: { lang: "de" },
  });
}

/**
 * Preset: Home route
 */
export function mockHomeRoute() {
  return createMockRoute({
    path: "/de/home",
    name: "home",
    params: { lang: "de" },
  });
}

/**
 * Preset: Profile route
 */
export function mockProfileRoute() {
  return createMockRoute({
    path: "/de/profile",
    name: "profile",
    params: { lang: "de" },
  });
}

/**
 * Preset: Settings route
 */
export function mockSettingsRoute() {
  return createMockRoute({
    path: "/de/settings/general",
    name: "general-settings",
    params: { lang: "de" },
  });
}

/**
 * Preset: Route with error message in query
 * @param {string} message - Error message
 */
export function mockErrorRoute(message = "error") {
  return createMockRoute({
    query: { message },
  });
}

/**
 * Preset: Route with success message in query
 * @param {string} message - Success message
 */
export function mockSuccessRoute(message = "success") {
  return createMockRoute({
    query: { message },
  });
}
