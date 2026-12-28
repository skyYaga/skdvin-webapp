<template>
  <v-chip
    size="small"
    :color="style.color"
    :prepend-icon="style.icon"
    variant="tonal"
    label
  >
    {{ $t(`appointmentState.${current}`) }}
  </v-chip>
</template>

<script setup>
import { computed } from "vue";

// The state as text with an icon: never by colour alone (WCAG 1.4.1).
const STATE_STYLE = {
  UNCONFIRMED: { color: "warning", icon: "mdi-email-alert-outline" },
  CONFIRMED: { color: "info", icon: "mdi-check" },
  ACTIVE: { color: "success", icon: "mdi-parachute" },
  DONE: { color: "secondary", icon: "mdi-check-all" },
};

const props = defineProps({
  state: { type: String, default: "CONFIRMED" },
});

const current = computed(() =>
  STATE_STYLE[props.state] ? props.state : "CONFIRMED",
);
const style = computed(() => STATE_STYLE[current.value]);
</script>
