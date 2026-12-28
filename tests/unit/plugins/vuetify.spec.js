import { describe, it, expect } from "vitest";
import vuetify from "@/plugins/vuetify";

// WCAG 2.x relative luminance / contrast ratio
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("vuetify theme", () => {
  const light = vuetify.theme.themes.value.light;
  const colors = light.colors;

  it("uses the approved darker brand red as primary", () => {
    expect(colors.primary).toBe("#c62828");
  });

  // These colors carry white text (buttons, app bar, snackbars, chips) and are
  // used as text on white/background (links, validation messages, icons).
  it.each([
    "primary",
    "primary-darken-1",
    "secondary",
    "accent",
    "error",
    "warning",
    "info",
    "success",
  ])(
    "%s passes WCAG AA (4.5:1) with white text and on the background",
    (name) => {
      expect(contrast(colors[name], "#ffffff")).toBeGreaterThanOrEqual(4.5);
      expect(contrast(colors[name], colors.background)).toBeGreaterThanOrEqual(
        4.5,
      );
    },
  );

  it("body text on surface and background is high contrast", () => {
    expect(
      contrast(colors["on-surface"], colors.surface),
    ).toBeGreaterThanOrEqual(7);
    expect(
      contrast(colors["on-background"], colors.background),
    ).toBeGreaterThanOrEqual(7);
  });

  // Field labels: on-surface at high-emphasis alpha (0.87) x medium-emphasis
  // opacity, on the filled-field background (#f7f7f7, measured by axe).
  it("field labels stay readable on filled fields (>= 4.5:1)", () => {
    const alpha = 0.87 * Number(light.variables["medium-emphasis-opacity"]);
    const bg = 0xf7;
    const blend = [1, 3, 5]
      .map((i) => parseInt(colors["on-surface"].slice(i, i + 2), 16))
      .map((c) =>
        Math.round(c * alpha + bg * (1 - alpha))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
    expect(contrast(`#${blend}`, "#f7f7f7")).toBeGreaterThanOrEqual(4.5);
  });

  describe("dark theme", () => {
    const dark = vuetify.theme.themes.value.dark.colors;

    // In dark mode these are text/icons on dark surfaces and carry dark text
    // (Vuetify picks dark on-colors for light tints).
    it.each([
      "primary",
      "secondary",
      "accent",
      "error",
      "warning",
      "info",
      "success",
    ])("%s passes AA on surface and background, and with dark text", (name) => {
      expect(contrast(dark[name], dark.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(dark[name], dark.background)).toBeGreaterThanOrEqual(4.5);
      expect(dark[`on-${name}`], `on-${name} must be set (dark text)`).toBe(
        "#1f1f1f",
      );
      expect(contrast(dark[name], dark[`on-${name}`])).toBeGreaterThanOrEqual(
        4.5,
      );
    });

    it("body text is high contrast", () => {
      expect(contrast(dark["on-surface"], dark.surface)).toBeGreaterThanOrEqual(
        7,
      );
      expect(
        contrast(dark["on-background"], dark.background),
      ).toBeGreaterThanOrEqual(7);
    });

    it("the app bar keeps the white title readable in both themes", () => {
      expect(contrast(colors["app-bar"], "#ffffff")).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(contrast(dark["app-bar"], "#ffffff")).toBeGreaterThanOrEqual(4.5);
    });
  });
});
