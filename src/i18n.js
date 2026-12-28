import { createI18n } from "vue-i18n";

function loadLocaleMessages() {
  // Vite uses import.meta.glob instead of require.context
  const locales = import.meta.glob("./locales/*.json", { eager: true });
  const messages = {};

  Object.keys(locales).forEach((key) => {
    const matched = key.match(/([A-Za-z0-9-_]+)\./i);
    if (matched && matched.length > 1) {
      const locale = matched[1];
      messages[locale] = locales[key].default || locales[key];
    }
  });

  return messages;
}

const messages = loadLocaleMessages();

// Define dateTimeFormats separately for vue-i18n
const dateTimeFormats = {
  en: {
    dateYearMonthDayShort: {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    },
    dateYearMonthDayWeekdayLong: {
      day: "2-digit",
      month: "2-digit",
      weekday: "long",
      year: "numeric",
    },
    dateYearMonthLong: {
      month: "long",
      year: "numeric",
    },
  },
  de: {
    dateYearMonthDayShort: {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    },
    dateYearMonthDayWeekdayLong: {
      day: "2-digit",
      month: "2-digit",
      weekday: "long",
      year: "numeric",
    },
    dateYearMonthLong: {
      month: "long",
      year: "numeric",
    },
  },
};

export default createI18n({
  legacy: false, // Use Composition API mode
  locale: import.meta.env.VITE_I18N_LOCALE || "de",
  fallbackLocale: import.meta.env.VITE_I18N_FALLBACK_LOCALE || "en",
  availableLocales: ["de", "en"],
  messages: messages,
  datetimeFormats: dateTimeFormats,
});
