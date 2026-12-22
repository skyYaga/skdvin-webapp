<template>
  <v-app>
    <NavBar />
    <v-main>
      <router-view />
      <v-footer padless>
        <v-row
          justify="center"
          no-gutters
        >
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
          <v-col
            class="py-2 text-center"
            cols="12"
          >
            &copy; {{ new Date().getFullYear() }} —
            <strong>skdv.in / mydropzone.de</strong>
          </v-col>
        </v-row>
      </v-footer>
    </v-main>
    <v-overlay v-model="overlay">
      <v-progress-circular
        indeterminate
        size="64"
      />
    </v-overlay>
  </v-app>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useLocale } from 'vuetify';
import { useRouter } from 'vue-router';
import NavBar from "@/components/NavBar.vue";
import { useSettingsStore } from "@/stores/settings";
import { useAppointmentsStore } from "@/stores/appointments";

const { locale } = useI18n();
const { current: vuetifyLocale } = useLocale();
const router = useRouter();
const settingsStore = useSettingsStore();
const appointmentsStore = useAppointmentsStore();

// Sync vue-i18n locale (set by the /:lang route guard) with Vuetify and with
// the Accept-Language the appointments store sends to the backend.
watch(locale, (newLocale) => {
  vuetifyLocale.value = newLocale;
  appointmentsStore.setLocale(newLocale);
}, { immediate: true });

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
  // The route's /:lang guard sets the locale during the initial navigation,
  // which finishes after mount: wait for it so /en/... loads English data.
  await router.isReady();
  await loadCommonSettings();
  if (
    typeof settingsStore.commonSettings !== "undefined" &&
    "dropzone" in settingsStore.commonSettings
  ) {
    document.title = settingsStore.commonSettings.dropzone.name;
  }
  overlay.value = false;
});
</script>

<style lang="sass">
@import '../node_modules/typeface-roboto/index.css'
</style>

<style>
/* Override default link colors to match theme */
a {
  color: #f44336 !important; /* Primary red color */
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

/* Ensure router-link active state uses primary color */
.router-link-active {
  color: #f44336 !important;
}

/* Keep navigation menu items black and smaller font size */
.v-list-item-title {
  color: rgba(0, 0, 0, 0.87) !important;
  font-size: 0.875rem !important;
}

.v-navigation-drawer a {
  color: rgba(0, 0, 0, 0.87) !important;
}

/* Reduce icon size in navigation drawer to match v2 */
.v-navigation-drawer .v-list-item__prepend > .v-icon {
  font-size: 1.5rem;
}
</style>
