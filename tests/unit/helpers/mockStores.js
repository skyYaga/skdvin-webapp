/**
 * Mock store state factories for Pinia testing
 *
 * Each factory function creates a mock initial state for a Pinia store.
 * Use these with the `stores` option in mountComponent:
 *
 * @example
 * mountComponent(MyComponent, {
 *   stores: {
 *     appointments: createMockAppointmentsStore({ appointments: [...testData] })
 *   }
 * })
 */

/**
 * Create mock appointments store state
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock appointments store state
 */
export function createMockAppointmentsStore(overrides = {}) {
  return {
    appointments: [],
    groupSlots: [],
    locale: "de",
    ...overrides,
  };
}

/**
 * Create mock jumpday store state
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock jumpday store state
 */
export function createMockJumpdayStore(overrides = {}) {
  return {
    jumpdays: [],
    ...overrides,
  };
}

/**
 * Create mock settings store state
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock settings store state
 */
export function createMockSettingsStore(overrides = {}) {
  return {
    commonSettings: {
      selfassignment: "READONLY",
      picAndVid: false,
      dropzone: {
        name: "Test Dropzone",
        priceListUrl: "https://example.com/prices",
      },
    },
    adminSettings: {
      tandemHours: 8,
      picVidPrice: 100,
      handcamPrice: 50,
    },
    languageSettings: {
      de: {
        dropzoneName: "Test Dropzone",
        contact: "test@example.com",
        faq: "Test FAQ",
      },
      en: {
        dropzoneName: "Test Dropzone",
        contact: "test@example.com",
        faq: "Test FAQ",
      },
    },
    ...overrides,
  };
}

/**
 * Create mock tandemmaster store state
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock tandemmaster store state
 */
export function createMockTandemmasterStore(overrides = {}) {
  return {
    tandemmasters: [],
    ...overrides,
  };
}

/**
 * Create mock videoflyer store state
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock videoflyer store state
 */
export function createMockVideoflyerStore(overrides = {}) {
  return {
    videoflyers: [],
    ...overrides,
  };
}

/**
 * Create mock users store state
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock users store state
 */
export function createMockUsersStore(overrides = {}) {
  return {
    users: [],
    ...overrides,
  };
}

/**
 * Create mock legacy vouchers store state
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock legacy vouchers store state
 */
export function createMockLegacyVouchersStore(overrides = {}) {
  return {
    vouchers: [],
    ...overrides,
  };
}

/**
 * Create a complete set of default store mocks
 * Useful for tests that need all stores initialized
 * @returns {Object} All store mocks with default state
 */
export function createDefaultStores() {
  return {
    appointments: createMockAppointmentsStore(),
    jumpday: createMockJumpdayStore(),
    settings: createMockSettingsStore(),
    tandemmaster: createMockTandemmasterStore(),
    videoflyer: createMockVideoflyerStore(),
    users: createMockUsersStore(),
    "legacy-vouchers": createMockLegacyVouchersStore(),
  };
}
