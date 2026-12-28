<template>
  <div>
    <v-navigation-drawer
      v-model="drawer"
      tag="nav"
      :aria-label="$t('a11y.mainNav')"
    >
      <!-- the entries are plain links inside the <nav> landmark, so the
           list wrapper gets no role (Vuetify's default would be listbox) -->
      <v-list nav role="none">
        <v-list-item link :to="'/' + locale + '/home'" prepend-icon="mdi-home">
          <v-list-item-title>{{ $t("home") }}</v-list-item-title>
        </v-list-item>
        <v-list-item
          link
          :to="'/' + locale + '/faq'"
          prepend-icon="mdi-frequently-asked-questions"
        >
          <v-list-item-title>{{ $t("faq.faq") }}</v-list-item-title>
        </v-list-item>
        <v-list-subheader
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          class="text-uppercase"
        >
          {{ $t("nav.operations") }}
        </v-list-subheader>
        <v-list-item
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          link
          :to="'/' + locale + '/jumpdays'"
          prepend-icon="mdi-calendar-month"
        >
          <v-list-item-title>{{ $t("jumpday.jumpdays") }}</v-list-item-title>
        </v-list-item>
        <v-list-item
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          link
          :to="'/' + locale + '/appointments'"
          prepend-icon="mdi-calendar-today"
        >
          <v-list-item-title>
            {{ $t("appointment.appointments") }}
          </v-list-item-title>
        </v-list-item>
        <v-list-item
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          link
          :to="'/' + locale + '/research'"
          prepend-icon="mdi-magnify"
        >
          <v-list-item-title>{{ $t("research.research") }}</v-list-item-title>
        </v-list-item>
        <v-list-item
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          link
          :to="'/' + locale + '/legacy-vouchers'"
          prepend-icon="mdi-file-certificate"
        >
          <v-list-item-title>
            {{ $t("voucher.legacy-vouchers") }}
          </v-list-item-title>
        </v-list-item>
        <v-list-subheader
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          class="text-uppercase"
        >
          {{ $t("nav.team") }}
        </v-list-subheader>
        <v-list-item
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          link
          :to="'/' + locale + '/tandemmaster'"
          prepend-icon="mdi-account-supervisor"
        >
          <v-list-item-title>
            {{ $t("tandemmaster.tandemmaster") }}
          </v-list-item-title>
        </v-list-item>
        <v-list-item
          v-if="
            !auth.isLoading.value &&
            auth.isAuthenticated.value &&
            isAdminOrModerator
          "
          link
          :to="'/' + locale + '/videoflyer'"
          prepend-icon="mdi-camera"
        >
          <v-list-item-title>
            {{ $t("videoflyer.videoflyer") }}
          </v-list-item-title>
        </v-list-item>
        <v-list-subheader
          v-if="!auth.isLoading.value && auth.isAuthenticated.value"
          class="text-uppercase"
        >
          {{ $t("nav.account") }}
        </v-list-subheader>
        <v-list-group
          v-if="!auth.isLoading.value && auth.isAuthenticated.value && isAdmin"
        >
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              role="button"
              prepend-icon="mdi-cog-outline"
            >
              <v-list-item-title>
                {{ $t("settings.settings") }}
              </v-list-item-title>
            </v-list-item>
          </template>
          <v-list-item link :to="'/' + locale + '/settings/general'">
            <v-list-item-title>{{ $t("general") }}</v-list-item-title>
          </v-list-item>
          <v-list-item link :to="'/' + locale + '/settings/users'">
            <v-list-item-title>{{ $t("users") }}</v-list-item-title>
          </v-list-item>
        </v-list-group>
        <v-list-item
          v-if="!auth.isLoading.value && auth.isAuthenticated.value"
          link
          :to="'/' + locale + '/profile'"
          prepend-icon="mdi-account"
        >
          <v-list-item-title>{{ $t("profile") }}</v-list-item-title>
        </v-list-item>
        <v-list-item
          v-if="!auth.isLoading.value && !auth.isAuthenticated.value"
          link
          role="button"
          prepend-icon="mdi-login"
          @click="login"
        >
          <v-list-item-title>{{ $t("login") }}</v-list-item-title>
        </v-list-item>
        <v-list-item
          v-if="!auth.isLoading.value && auth.isAuthenticated.value"
          link
          role="button"
          prepend-icon="mdi-logout"
          @click="logout"
        >
          <v-list-item-title>{{ $t("logout") }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>
    <v-app-bar>
      <v-app-bar-nav-icon
        :aria-label="$t('a11y.openMenu')"
        :aria-expanded="String(drawer)"
        @click.stop="drawer = !drawer"
      />
      <v-app-bar-title>{{ dropzoneName }}</v-app-bar-title>
      <v-spacer />
      <v-btn
        :icon="
          themePreference.isDark() ? 'mdi-weather-sunny' : 'mdi-weather-night'
        "
        :aria-label="$t('a11y.darkMode')"
        :aria-pressed="String(themePreference.isDark())"
        @click="themePreference.toggle()"
      />
      <LocaleChanger />
    </v-app-bar>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useSettingsStore } from "@/stores/settings";
import { roleUtil } from "../shared/roles";
import LocaleChanger from "../components/LocaleChanger.vue";
import { useThemePreference } from "@/composables/useThemePreference";

const { locale } = useI18n();
const auth = useAuth0();
const settingsStore = useSettingsStore();
const themePreference = useThemePreference();

const drawer = ref(true);

const dropzoneName = computed(() => {
  const commonSettings = settingsStore.commonSettings;
  if (
    typeof commonSettings !== "undefined" &&
    "dropzone" in commonSettings &&
    "name" in commonSettings.dropzone
  ) {
    return commonSettings.dropzone.name;
  }
  return "";
});

const isAdmin = computed(() => {
  return roleUtil.isAdmin(auth);
});

const isAdminOrModerator = computed(() => {
  return roleUtil.isAdminOrModerator(auth);
});

const login = () => {
  auth.loginWithRedirect();
};

const logout = () => {
  auth.logout({
    logoutParams: {
      returnTo: window.location.origin,
    },
  });
};
</script>
