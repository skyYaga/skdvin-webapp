import { ref, watch } from "vue";
import { useTheme } from "vuetify";

const STORAGE_KEY = "skdvin-theme";
const darkQuery = () => window.matchMedia?.("(prefers-color-scheme: dark)");

// "light" | "dark", or null: follow the operating system
const stored = ref(readStored());
let initialised = false;

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null; // storage blocked (private mode)
  }
}

function systemTheme() {
  return darkQuery()?.matches ? "dark" : "light";
}

// Applies the theme to Vuetify, the native controls (date input, scrollbars)
// and the browser UI colour. The first call (App.vue) sets everything up.
export function useThemePreference() {
  const theme = useTheme();

  const apply = () => {
    const name = stored.value ?? systemTheme();
    theme.change(name);
    document.documentElement.style.colorScheme = name;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme.themes.value[name].colors["app-bar"]);
  };

  if (!initialised) {
    initialised = true;
    watch(stored, apply, { immediate: true });
    darkQuery()?.addEventListener?.("change", () => {
      if (stored.value === null) apply();
    });
  }

  const isDark = () => theme.global.name.value === "dark";

  function toggle() {
    stored.value = isDark() ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, stored.value);
    } catch {
      // not remembered, still switched for this visit
    }
  }

  return { isDark, toggle };
}

// tests only
export function __resetThemePreference() {
  initialised = false;
  stored.value = readStored();
}
