<template>
  <div style="position: relative; display: inline-block;">
    <button
      @click="toggleMenu"
      style="background: none; border: none; color: white; cursor: pointer; padding: 8px 16px; display: flex; align-items: center; gap: 4px;"
    >
      <span class="mdi mdi-translate"></span>
      {{ conditionalLang(locale) }}
      <span class="mdi mdi-chevron-down"></span>
    </button>

    <div
      v-if="menuOpen"
      style="position: fixed; top: 64px; right: 16px; z-index: 10000; min-width: 150px; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.2); border-radius: 4px;"
    >
      <div
        v-for="(lang, i) in availableLangs"
        :key="`lang-${i}`"
        @click="changeLocale(lang)"
        style="padding: 12px 16px; cursor: pointer; color: black;"
        @mouseover="$event.target.style.backgroundColor='#f5f5f5'"
        @mouseout="$event.target.style.backgroundColor='white'"
      >
        {{ longLang(lang) }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter, useRoute } from 'vue-router';
import { useDisplay } from 'vuetify';
import { useAppointmentsStore } from "@/stores/appointments";
import { useSettingsStore } from "@/stores/settings";

const { locale, availableLocales, t } = useI18n();
const router = useRouter();
const route = useRoute();
const display = useDisplay();
const appointmentsStore = useAppointmentsStore();
const settingsStore = useSettingsStore();

const menuOpen = ref(false);

const availableLangs = computed(() => {
  return availableLocales.filter(
    (l) => l.toUpperCase() !== locale.value.toUpperCase()
  );
});

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value;
};

const changeLocale = async (lang) => {
  menuOpen.value = false;

  // Update i18n locale
  locale.value = lang;
  appointmentsStore.setLocale(lang);
  await loadCommonSettings();

  // Navigate to the new locale path
  const currentPath = route.path;
  const newPath = currentPath.replace(/^\/[a-z]{2}/, `/${lang}`);
  router.push(newPath);
};

const conditionalLang = (lang) => {
  if (display.name.value === "xs") {
    switch (lang) {
      case "de":
        return lang;
      case "en":
        return lang;
      default:
        return "";
    }
  }
  return longLang(lang);
};

const longLang = (lang) => {
  if (lang === "de") {
    return t("Deutsch");
  }
  if (lang === "en") {
    return t("English");
  }
  return "";
};

const loadCommonSettings = async () => {
  await settingsStore.getCommonSettings(locale.value);
};
</script>
