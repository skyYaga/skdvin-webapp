<template>
  <v-row
    v-if="
      typeof settings !== 'undefined' &&
        typeof settings.commonSettings !== 'undefined' &&
        (('homepageHintTitle' in settings.commonSettings &&
          settings.commonSettings.homepageHintTitle !== '') ||
          ('homepageHint' in settings.commonSettings &&
            settings.commonSettings.homepageHint !== ''))
    "
  >
    <v-col
      cols="12"
      md="5"
    >
      <v-alert
        prominent
        type="info"
      >
        <h3>{{ settings.commonSettings.homepageHintTitle }}</h3>
        <span style="white-space: pre-line">{{
          settings.commonSettings.homepageHint
        }}</span>
      </v-alert>
    </v-col>
  </v-row>
</template>

<script setup>
import { computed } from "vue";
import { useSettingsStore } from "@/stores/settings";

const settingsStore = useSettingsStore();
const settings = computed(() => settingsStore);
</script>
