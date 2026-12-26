<template>
  <v-dialog
    v-model="dialog"
    width="300"
  >
    <template #activator="{ props: activatorProps }">
      <v-btn
        v-bind="activatorProps"
        icon="mdi-information"
        variant="text"
        density="comfortable"
        :aria-label="$t('a11y.moreInfo', { topic: heading })"
      />
    </template><v-card>
      <v-card-title>{{ heading }}</v-card-title>
      <v-card-text>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div v-html="sanitizedText" />
        <p class="pt-5">
          {{ $t("pricelist.infos") }}
          <a
            :href="pricelist"
            target="_blank"
            rel="noopener noreferrer"
          >{{
            $t("pricelist.pricelist")
          }}</a>
        </p>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn
          color="primary"
          variant="text"
          @click="dialog = false"
        >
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
