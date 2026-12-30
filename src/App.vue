<template>
  <v-app>
    <NavBar />
    <v-main>
      <router-view />
      <v-footer>
        <v-row class="justify-center" no-gutters>
          <v-btn
            v-for="link in links"
            :key="link.name"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            variant="text"
            rounded
            class="mt-2"
          >
            {{ $t(link.name) }}
          </v-btn>
          <v-col class="py-2 text-center" cols="12">
            &copy; {{ new Date().getFullYear() }} —
            <strong>skdv.in / mydropzone.de</strong>
          </v-col>
        </v-row>
      </v-footer>
    </v-main>
    <AppSnackbar />
    <v-overlay v-model="overlay" class="align-center justify-center" persistent>
      <v-progress-circular
        indeterminate
        size="64"
        color="primary"
        role="status"
        :aria-label="$t('loading')"
      />
    </v-overlay>
  </v-app>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useLocale } from "vuetify";
import { useRouter } from "vue-router";
import * as Sentry from "@sentry/vue";
import NavBar from "@/components/NavBar.vue";
import AppSnackbar from "@/components/AppSnackbar.vue";
import { useThemePreference } from "@/composables/useThemePreference";
import { useSettingsStore } from "@/stores/settings";
import { useAppointmentsStore } from "@/stores/appointments";

const { locale } = useI18n();
const { current: vuetifyLocale } = useLocale();
useThemePreference();
const router = useRouter();
const settingsStore = useSettingsStore();
const appointmentsStore = useAppointmentsStore();

// Sync vue-i18n locale (set by the /:lang route guard) with Vuetify and with
// the Accept-Language the appointments store sends to the backend.
watch(
  locale,
  (newLocale) => {
    vuetifyLocale.value = newLocale;
    appointmentsStore.setLocale(newLocale);
    // Screen readers pick pronunciation from <html lang> (WCAG 3.1.1)
    document.documentElement.lang = newLocale;
  },
  { immediate: true },
);

const overlay = ref(false);
const links = [
  {
    url: "https://skdv.in/datenschutzerklaerung/",
    name: "privacyStatement",
  },
  {
    url: "https://skdv.in/impressum/",
    name: "imprint",
  },
];

const loadCommonSettings = async () => {
  await settingsStore.getCommonSettings(locale.value);
};

onMounted(async () => {
  overlay.value = true;
  try {
    // The route's /:lang guard sets the locale during the initial navigation,
    // which finishes after mount: wait for it so /en/... loads English data.
    await router.isReady();
    await loadCommonSettings();
    if (settingsStore.commonSettings?.dropzone?.name) {
      document.title = settingsStore.commonSettings.dropzone.name;
    }
  } catch (error) {
    Sentry.captureException(error);
  } finally {
    // Never leave the app blocked behind the overlay, even if the settings
    // request fails: the booking form still works without them.
    overlay.value = false;
  }
});
</script>

<style>
/* Inline links in text use the theme's primary color (5.6:1 on white).
   Buttons and list items rendered as <a> keep their own Vuetify colors. */
a:not(.v-btn):not(.v-list-item) {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
  text-underline-offset: 2px;
}

a:not(.v-btn):not(.v-list-item):hover {
  text-decoration-thickness: 2px;
}
</style>
