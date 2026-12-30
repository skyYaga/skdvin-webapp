<template>
  <v-dialog v-model="dialog" max-width="480" scrollable>
    <template #activator="{ props: activatorProps }">
      <v-btn
        v-bind="activatorProps"
        icon="mdi-information-outline"
        variant="text"
        density="comfortable"
        class="text-medium-emphasis"
        :aria-label="$t('a11y.moreInfo', { topic: heading })"
      />
    </template>
    <!-- same look as the other cards: flat, bordered, rounded -->
    <v-card class="info-dialog" rounded="lg">
      <v-card-item>
        <template #prepend>
          <v-icon icon="mdi-information-outline" color="primary" />
        </template>
        <v-card-title tag="h2" class="text-title-large text-wrap">
          {{ heading }}
        </v-card-title>
        <template #append>
          <v-btn
            icon="mdi-close"
            variant="text"
            density="comfortable"
            :aria-label="$t('a11y.close')"
            @click="dialog = false"
          />
        </template>
      </v-card-item>
      <v-card-text class="text-body-large pt-2">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div v-html="sanitizedText" />
        <p v-if="pricelist" class="text-medium-emphasis mt-4">
          {{ $t("pricelist.hint") }}
        </p>
      </v-card-text>
      <v-card-actions class="px-4 pb-4">
        <v-btn
          v-if="pricelist"
          :href="pricelist"
          target="_blank"
          rel="noopener noreferrer"
          variant="text"
          color="primary"
          append-icon="mdi-open-in-new"
          class="pricelist-link"
        >
          {{ $t("pricelist.open") }}
        </v-btn>
        <v-spacer />
        <v-btn color="primary" variant="flat" @click="dialog = false">
          {{ $t("ok") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed } from "vue";
import { useSettingsStore } from "@/stores/settings";
import DOMPurify from "dompurify";

const props = defineProps({
  heading: {
    type: String,
    default: "",
  },
  text: { type: String, default: "" },
});

const settingsStore = useSettingsStore();

const dialog = ref(false);

const pricelist = computed(() => {
  let commonSettings = settingsStore.commonSettings;
  if (typeof commonSettings?.dropzone?.priceListUrl !== "undefined") {
    return commonSettings.dropzone.priceListUrl;
  }
  return "";
});

const sanitizedText = computed(() => DOMPurify.sanitize(props.text));
</script>
