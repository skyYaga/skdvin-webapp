<template>
  <header class="page-header d-flex flex-wrap align-center ga-4 mb-4">
    <div class="flex-grow-1">
      <h1 class="text-h4">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="text-body-1 text-medium-emphasis mt-1 mb-0">
        {{ subtitle }}
      </p>
    </div>
    <div v-if="$slots.actions" class="d-flex flex-wrap ga-2">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup>
// One heading style for every page (h1, text-h4), with optional actions.
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
});
</script>
