<template>
  <v-container class="py-8">
    <v-row justify="center">
      <v-col
        cols="12"
        sm="10"
        md="8"
        lg="6"
      >
        <v-card
          class="text-center pa-6 result-page"
          :class="`result-page--${type}`"
        >
          <div
            v-if="type === 'loading'"
            class="mb-4"
          >
            <v-progress-circular
              indeterminate
              color="primary"
              size="56"
              role="status"
              :aria-label="title"
            />
          </div>
          <v-icon
            v-else
            :icon="icon"
            :color="type"
            size="64"
            class="mb-4"
            aria-hidden="true"
          />
          <h1
            ref="headingRef"
            class="text-h5 mb-3"
            tabindex="-1"
          >
            {{ title }}
          </h1>
          <div
            class="text-body-1"
            :role="type === 'error' ? 'alert' : undefined"
            aria-live="polite"
          >
            <slot />
          </div>
          <div
            v-if="$slots.actions"
            class="d-flex flex-wrap justify-center ga-2 mt-6"
          >
            <slot name="actions" />
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed, ref, watch, nextTick } from "vue";

const props = defineProps({
  // success | error | info | loading
  type: {
    type: String,
    default: "info",
    validator: (v) => ["success", "error", "info", "loading"].includes(v),
  },
  title: { type: String, default: "" },
});

const ICONS = {
  success: "mdi-check-circle",
  error: "mdi-alert-circle",
  info: "mdi-email-check-outline",
};
const icon = computed(() => ICONS[props.type]);

// Focus the heading when the result arrives, so screen readers announce it.
const headingRef = ref(null);
watch(
  () => props.type,
  async () => {
    await nextTick();
    headingRef.value?.focus();
  },
  { immediate: true }
);
</script>

<style scoped>
h1:focus {
  outline: none;
}
</style>
