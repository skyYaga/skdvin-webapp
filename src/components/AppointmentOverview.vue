<template>
  <v-card
    class="appointment-card"
    :class="`appointment-card--${state.toLowerCase()}`"
  >
    <v-card-item>
      <v-card-title class="text-body-large font-weight-bold text-wrap">
        <router-link
          class="appointment-link"
          :to="{
            name: 'appointment-details',
            params: { id: appointment.appointmentId },
          }"
        >
          {{ appointment.appointmentId }} {{ customerName }}
        </router-link>
      </v-card-title>
      <AppointmentStateChip :state="state" class="mt-1" />
    </v-card-item>
    <v-card-text class="pb-2">
      <p>{{ appointment.tandem }}x {{ $t("tandem.tandem") }}</p>
      <p v-if="appointment.picOrVid > 0">
        {{ appointment.picOrVid }}x {{ $t("picOrVid.picOrVid") }}
      </p>
      <p v-if="appointment.picAndVid > 0">
        {{ appointment.picAndVid }}x {{ $t("picAndVid.picAndVid") }}
      </p>
      <p v-if="appointment.handcam > 0">
        {{ appointment.handcam }}x {{ $t("handcam.handcam") }}
      </p>
      <p v-if="appointment.note" class="appointment-note text-body-medium mt-2">
        <v-icon icon="mdi-note-text-outline" size="small" aria-hidden="true" />
        {{ appointment.note }}
      </p>
    </v-card-text>
    <v-card-actions class="pt-0">
      <AppointmentStateToggle :appointment="appointment" />
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { computed } from "vue";
import AppointmentStateChip from "./appointments/AppointmentStateChip.vue";
import AppointmentStateToggle from "./appointments/AppointmentStateToggle.vue";

const props = defineProps({
  appointment: {
    type: Object,
    default: () => ({}),
  },
});

const state = computed(() => props.appointment.state || "CONFIRMED");
const customerName = computed(() =>
  `${props.appointment.customer?.firstName ?? ""} ${props.appointment.customer?.lastName ?? ""}`.trim(),
);
</script>

<style scoped>
/* the state is shown as text (chip); the border is an extra cue only */
.appointment-card {
  border-left: 6px solid transparent;
}

.appointment-card--unconfirmed {
  border-left-color: rgb(var(--v-theme-warning));
}

.appointment-card--confirmed {
  border-left-color: rgb(var(--v-theme-info));
}

.appointment-card--active {
  border-left-color: rgb(var(--v-theme-success));
}

.appointment-card--done {
  border-left-color: rgb(var(--v-theme-secondary));
}

.appointment-link {
  font-weight: 500;
}

.appointment-note {
  background: color-mix(in srgb, rgb(var(--v-theme-warning)) 8%, transparent);
  border-radius: 4px;
  padding: 4px 8px;
  white-space: pre-line;
}
</style>
