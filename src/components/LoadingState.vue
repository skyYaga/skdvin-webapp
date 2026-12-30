<template>
  <div class="loading-state" role="status" aria-live="polite">
    <v-progress-linear
      indeterminate
      color="primary"
      rounded
      class="mb-3"
      aria-hidden="true"
    />
    <p class="text-body-medium text-medium-emphasis mb-3">
      {{ message || $t("loading") }}
    </p>
    <v-skeleton-loader v-if="skeleton" :type="skeleton" aria-hidden="true" />
  </div>
</template>

<script setup>
// Replaces the "info alert with a spinner" pattern: a progress bar, the
// message for screen readers and, optionally, a skeleton of the content.
defineProps({
  message: { type: String, default: "" },
  skeleton: { type: String, default: "" },
});
</script>
