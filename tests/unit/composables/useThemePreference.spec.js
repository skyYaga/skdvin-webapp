import { describe, it, expect, beforeEach, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { mount } from "@vue/test-utils";
import { createVuetify } from "vuetify";
import {
  useThemePreference,
  __resetThemePreference,
} from "@/composables/useThemePreference";

const setSystemDark = (dark) => {
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: dark, addEventListener: vi.fn() });
};

const mountWithTheme = () => {
  const vuetify = createVuetify({
    theme: {
      defaultTheme: "light",
      themes: {
        light: { dark: false, colors: { "app-bar": "#c62828" } },
        dark: { dark: true, colors: { "app-bar": "#2a2a2a" } },
      },
    },
  });
  let api;
  const Comp = defineComponent({
    setup() {
      api = useThemePreference();
      return () => h("div");
    },
  });
  mount(Comp, { global: { plugins: [vuetify] } });
  return { api, vuetify };
};

describe("useThemePreference", () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '<meta name="theme-color" content="#c62828">';
    __resetThemePreference();
  });

  it("follows the system setting when nothing is stored", () => {
    setSystemDark(true);
    const { api, vuetify } = mountWithTheme();
    expect(api.isDark()).toBe(true);
    expect(vuetify.theme.global.name.value).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(
      document
        .querySelector('meta[name="theme-color"]')
        .getAttribute("content"),
    ).toBe("#2a2a2a");
  });

  it("toggling remembers the choice over the system setting", async () => {
    setSystemDark(false);
    const { api } = mountWithTheme();
    expect(api.isDark()).toBe(false);
    api.toggle();
    await nextTick();
    expect(api.isDark()).toBe(true);
    expect(localStorage.getItem("skdvin-theme")).toBe("dark");

    __resetThemePreference();
    const again = mountWithTheme();
    expect(again.api.isDark()).toBe(true);
  });
});
