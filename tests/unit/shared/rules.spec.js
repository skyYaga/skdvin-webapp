import { describe, it, expect } from "vitest";
import {
  emailRules,
  emailRulesOptional,
  telRules,
  telRulesOptional,
  zipRules,
  nameRules,
  isHttpUrl,
  urlRulesOptional,
} from "@/shared/rules";

const i18n = { t: (key) => key };
// first failing message, or true
const check = (rules, v) =>
  rules(i18n)
    .map((r) => r(v))
    .find((r) => r !== true) ?? true;

describe("shared/rules", () => {
  describe("zipRules (international)", () => {
    it.each([
      "12345",
      "1010",
      "8001",
      "SW1A 1AA",
      "1012 AB",
      "K1A 0B6",
      "00-950",
      "D02 X285",
    ])("accepts %s", (zip) => expect(check(zipRules, zip)).toBe(true));

    it("requires a value", () => {
      expect(check(zipRules, "")).toBe("rules.zipNeeded");
      expect(check(zipRules, undefined)).toBe("rules.zipNeeded");
    });

    it.each(["ab", "12", "12345678901", "<script>", "-1234", "1234-", "ä1234"])(
      "rejects %s",
      (zip) => {
        expect(check(zipRules, zip)).toBe("rules.zipValid");
      },
    );

    it("ignores surrounding whitespace", () => {
      expect(check(zipRules, " 12345 ")).toBe(true);
    });
  });

  describe("emailRules (required)", () => {
    it("requires a value", () => {
      expect(check(emailRules, "")).toBe("rules.emailNeeded");
    });

    // regression: the rule used to be `!!v || regex`, which let any text pass
    it("rejects invalid addresses", () => {
      expect(check(emailRules, "not-an-email")).toBe("rules.emailValid");
    });

    it("accepts valid addresses", () => {
      expect(check(emailRules, "max@example.com")).toBe(true);
    });
  });

  describe("emailRulesOptional", () => {
    it("allows empty, validates otherwise", () => {
      expect(check(emailRulesOptional, "")).toBe(true);
      expect(check(emailRulesOptional, "x@y")).toBe("rules.emailValid");
    });
  });

  describe("telRules", () => {
    it("requires a value", () => {
      expect(check(telRules, "")).toBe("rules.telNeeded");
    });

    it.each([
      "0170 1234567",
      "+49 170 1234567",
      "+49 (0)170 123456",
      "0170/123456",
      "0170-123456",
    ])("accepts %s", (tel) => expect(check(telRules, tel)).toBe(true));

    // regression: the rule used to be `!!v || regex`, which let any text pass
    it.each(["abc", "12345", "call me 01701234567"])("rejects %s", (tel) => {
      expect(check(telRules, tel)).toBe("rules.telValid");
    });

    it("optional variant allows empty", () => {
      expect(check(telRulesOptional, "")).toBe(true);
      expect(check(telRulesOptional, "abc")).toBe("rules.telValid");
    });
  });

  describe("nameRules", () => {
    it("requires a value of at most 40 characters", () => {
      expect(check(nameRules, "")).toBe("rules.fieldHasToBeFilled");
      expect(check(nameRules, "a".repeat(41))).toBe("rules.max40Chars");
      expect(check(nameRules, "Max")).toBe(true);
    });
  });

  describe("urlRulesOptional / isHttpUrl", () => {
    it.each(["https://fsz-hassfurt.de/danke", "http://example.com"])(
      "accepts %s",
      (url) => {
        expect(check(urlRulesOptional, url)).toBe(true);
        expect(isHttpUrl(url)).toBe(true);
      },
    );

    it("accepts an empty value (no redirect)", () => {
      expect(check(urlRulesOptional, "")).toBe(true);
      expect(isHttpUrl("")).toBe(false);
    });

    it.each([
      "javascript:alert(1)",
      "fsz-hassfurt.de/danke",
      "/relative",
      "ftp://example.com",
    ])("rejects %s", (url) => {
      expect(check(urlRulesOptional, url)).toBe("rules.urlValid");
      expect(isHttpUrl(url)).toBe(false);
    });

    it("isHttpUrl ignores non-strings", () => {
      expect(isHttpUrl(undefined)).toBe(false);
      expect(isHttpUrl(null)).toBe(false);
    });
  });
});
