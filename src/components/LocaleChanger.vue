<template>
  <v-menu
    v-model="menuOpen"
    location="bottom end"
  >
    <template #activator="{ props: activatorProps }">
      <v-btn
        v-bind="activatorProps"
        variant="text"
        prepend-icon="mdi-translate"
        append-icon="mdi-chevron-down"
        :lang="locale"
      >
        {{ conditionalLang(locale) }}
      </v-btn>
    </template>
    <v-list
      role="menu"
      :aria-label="$t('a11y.changeLanguage')"
    >
      <v-list-item
        v-for="lang in availableLangs"
        :key="`lang-${lang}`"
        role="menuitem"
        :lang="lang"
        @click="changeLocale(lang)"
      >
        <v-list-item-title>{{ longLang(lang) }}</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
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
