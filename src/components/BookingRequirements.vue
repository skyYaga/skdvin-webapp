<template>
  <v-card variant="tonal" color="secondary" class="booking-requirements">
    <v-card-title
      tag="h3"
      class="text-body-large font-weight-bold text-wrap pt-4"
    >
      {{ $t("requirements.title") }}
    </v-card-title>
    <v-card-text>
      <ul class="requirements-list">
        <li v-for="item in items" :key="item.key" class="d-flex ga-3 mb-2">
          <v-icon
            :icon="item.icon"
            size="small"
            aria-hidden="true"
            class="mt-1"
          />
          <span>{{ $t(`requirements.${item.key}`) }}</span>
        </li>
      </ul>
    </v-card-text>
  </v-card>
</template>

<script setup>
// Limits from the jump regulations (jumpregulations.text), shown before the
// customer picks a date so nobody finds out at the last step.
const items = [
  { key: "height", icon: "mdi-human-male-height" },
  { key: "weight", icon: "mdi-scale-bathroom" },
  { key: "age", icon: "mdi-account-child" },
  { key: "time", icon: "mdi-clock-outline" },
];
</script>

<style scoped>
.requirements-list {
  list-style: none;
  padding: 0;
}

/* a flex item does not shrink below its longest word by default: long German
   words ("Erziehungsberechtigten") overflowed the narrower md column */
.requirements-list span {
  min-width: 0;
  hyphens: auto;
  overflow-wrap: break-word;
}
</style>
