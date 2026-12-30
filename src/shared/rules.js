const emailRegex =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

// Digits, spaces and + ( ) / - (e.g. "+49 (0)170 123456", "0170/123456").
const telRegex = /^[0-9 +()/-]{6,}$/;

// International postal codes: 3-10 letters/digits, spaces and dashes only
// inside (12345, 1010, SW1A 1AA, 1012 AB, K1A 0B6, 00-950).
const zipRegex = /^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/;

// Only absolute http(s) links: settings are stored unvalidated by the API, so
// this also keeps javascript: or relative URLs out of redirects and links.
export const isHttpUrl = (v) => {
  if (typeof v !== "string" || v.trim() === "") return false;
  try {
    const url = new URL(v.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

export const emailRules = (i18n) => [
  (v) => !!v || i18n.t("rules.emailNeeded"),
  (v) => emailRegex.test(v) || i18n.t("rules.emailValid"),
];

export const emailRulesOptional = (i18n) => [
  (v) => !v || emailRegex.test(v) || i18n.t("rules.emailValid"),
];

export const nameRules = (i18n) => [
  (v) => !!v || i18n.t("rules.fieldHasToBeFilled"),
  (v) => (v && v.length <= 40) || i18n.t("rules.max40Chars"),
];

export const telRules = (i18n) => [
  (v) => !!v || i18n.t("rules.telNeeded"),
  (v) => telRegex.test(v) || i18n.t("rules.telValid"),
];

export const telRulesOptional = (i18n) => [
  (v) => !v || telRegex.test(v) || i18n.t("rules.telValid"),
];

export const dateOfBirthRules = (i18n) => [
  (v) => !!v || i18n.t("rules.dateOfBirthNeeded"),
];

export const zipRules = (i18n) => [
  (v) => !!v || i18n.t("rules.zipNeeded"),
  (v) => zipRegex.test(String(v).trim()) || i18n.t("rules.zipValid"),
];

export const gdprRules = (i18n) => [(v) => !!v || i18n.t("rules.gdpr")];

export const urlRulesOptional = (i18n) => [
  (v) => !v || isHttpUrl(v) || i18n.t("rules.urlValid"),
];
