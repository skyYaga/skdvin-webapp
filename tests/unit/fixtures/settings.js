/**
 * Test fixtures for settings data
 */

/**
 * Create mock common settings
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock common settings
 */
export function createMockCommonSettings(overrides = {}) {
  return {
    selfassignment: "READONLY",
    picAndVid: false,
    dropzone: {
      name: "Test Dropzone",
      priceListUrl: "https://example.com/prices",
    },
    ...overrides,
  };
}

/**
 * Create mock admin settings
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock admin settings
 */
export function createMockAdminSettings(overrides = {}) {
  return {
    tandemHours: 8,
    picVidPrice: 100,
    handcamPrice: 50,
    ...overrides,
  };
}

/**
 * Create mock language settings for a locale
 * @param {string} locale - Locale code (de, en)
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock language settings
 */
export function createMockLanguageSettings(locale = "de", overrides = {}) {
  const defaults = {
    de: {
      dropzoneName: "Test Dropzone",
      contact: "kontakt@test.de",
      faq: "<h2>FAQ</h2><p>Häufige Fragen...</p>",
    },
    en: {
      dropzoneName: "Test Dropzone",
      contact: "contact@test.com",
      faq: "<h2>FAQ</h2><p>Frequently asked questions...</p>",
    },
  };

  return {
    ...defaults[locale],
    ...overrides,
  };
}

/**
 * Create complete mock language settings object
 * @param {Object} overrides - Properties to override (by locale)
 * @returns {Object} Mock language settings for all locales
 */
export function createMockLanguageSettingsAll(overrides = {}) {
  return {
    de: createMockLanguageSettings("de", overrides.de),
    en: createMockLanguageSettings("en", overrides.en),
  };
}

/**
 * Create a complete mock settings object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock complete settings
 */
export function createMockSettings(overrides = {}) {
  return {
    commonSettings: createMockCommonSettings(overrides.commonSettings),
    adminSettings: createMockAdminSettings(overrides.adminSettings),
    languageSettings: createMockLanguageSettingsAll(overrides.languageSettings),
  };
}

/**
 * Mock settings with selfassignment enabled for write/delete
 */
export function createSettingsWithSelfAssignment(mode = "WRITE_DELETE") {
  return createMockSettings({
    commonSettings: {
      selfassignment: mode,
    },
  });
}

/**
 * Mock settings with picAndVid feature enabled
 */
export function createSettingsWithPicAndVid() {
  return createMockSettings({
    commonSettings: {
      picAndVid: true,
    },
  });
}
