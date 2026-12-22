/**
 * Mock i18n utilities for testing vue-i18n functionality
 */

/**
 * Create a mock i18n $t function
 * By default, returns the key with interpolated parameters
 * @param {Object} customTranslations - Custom translation overrides
 * @returns {Function} Mock $t function
 *
 * @example
 * const $t = createMock$t({ 'welcome.message': 'Welcome!' })
 * $t('welcome.message') // => 'Welcome!'
 * $t('unknown.key') // => 'unknown.key'
 */
export function createMock$t(customTranslations = {}) {
  return (key, params) => {
    // Check for custom translation first
    if (customTranslations[key]) {
      let result = customTranslations[key]
      if (params) {
        Object.keys(params).forEach(param => {
          result = result.replace(`{${param}}`, params[param])
        })
      }
      return result
    }

    // Default: return key with params interpolated
    if (!params) return key
    let result = key
    Object.keys(params).forEach(param => {
      result = result.replace(`{${param}}`, params[param])
    })
    return result
  }
}

/**
 * Create a mock i18n instance
 * @param {Object} options - Configuration options
 * @returns {Object} Mock i18n instance
 */
export function createMockI18n(options = {}) {
  const {
    locale = 'de',
    fallbackLocale = 'en',
    translations = {},
  } = options

  return {
    locale: { value: locale },
    fallbackLocale: { value: fallbackLocale },
    t: createMock$t(translations),
    d: (date, format) => {
      // Simple date formatter for testing
      if (date instanceof Date) {
        return date.toLocaleDateString(locale)
      }
      return String(date)
    },
    n: (number, format) => {
      // Simple number formatter for testing
      return String(number)
    },
  }
}

/**
 * Common German translations for testing
 */
export const commonTranslations = {
  'appointment.details': 'Termindetails',
  'appointment.overview.back': 'Zurück zur Übersicht',
  'tandem.tandem': 'Tandem',
  'tandem.tandems': 'Tandems',
  'picOrVid.picOrVid': 'Foto oder Video',
  'picAndVid.picAndVid': 'Foto und Video',
  'handcam.handcam': 'Handcam',
  'notes': 'Notizen',
  'firstName': 'Vorname',
  'lastName': 'Nachname',
  'email': 'E-Mail',
  'phone': 'Telefon',
  'address': 'Adresse',
  'city': 'Stadt',
  'zip': 'PLZ',
  'save': 'Speichern',
  'cancel': 'Abbrechen',
  'delete': 'Löschen',
  'update': 'Aktualisieren',
  'reset': 'Zurücksetzen',
  'search': 'Suchen',
  'active': 'Aktiv',
  'done': 'Erledigt',
  'ok': 'OK',
  'yes': 'Ja',
  'no': 'Nein',
  'loading': 'Lädt...',
  'error': 'Fehler',
  'success': 'Erfolg',
  'accessdenied': 'Zugriff verweigert',
}
