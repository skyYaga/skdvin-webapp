<template>
  <v-card :color="getColorForState">
    <v-card-title>
      <router-link
        v-slot="{ navigate }"
        :to="{
          name: 'appointment-details',
          params: { id: appointment.appointmentId },
        }"
        custom
      >
        <button
          role="link"
          class="button"
          @click="navigate"
          @keypress.enter="navigate"
        >
          {{ appointment.appointmentId }} {{ appointment.customer.firstName }}
          {{ appointment.customer.lastName }}
        </button>
      </router-link>
    </v-card-title>
    <v-card-text>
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
      <v-textarea
        v-if="appointment.note !== ''"
        :model-value="appointment.note"
        disabled
        rows="1"
        auto-grow
        variant="solo"
        class="text-body-2 bg-amber-lighten-4"
      />
    </v-card-text>
    <v-card-actions class="mt-n5">
      <v-btn
        size="small"
        :loading="loading"
        :disabled="loading"
        @click="changeAppointmentState('ACTIVE')"
      >
        {{ $t("active") }}
      </v-btn>
      <v-btn
        size="small"
        :loading="loading"
        :disabled="loading"
        @click="changeAppointmentState('DONE')"
      >
        {{ $t("done") }}
      </v-btn>
      <v-btn
        size="small"
        :loading="loading"
        :disabled="loading"
        @click="changeAppointmentState('CONFIRMED')"
      >
        {{ $t("reset") }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { ref, computed } from "vue";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";

const props = defineProps({
  appointment: {
    type: Object,
    default: () => {},
  },
});

const auth = useAuth0();
const appointmentsStore = useAppointmentsStore();

const loading = ref(false);

const getColorForState = computed(() => {
  let appointmentState = props.appointment.state;
  if (appointmentState === "UNCONFIRMED") {
    return "amber";
  }
  if (appointmentState === "ACTIVE") {
    return "light-green";
  }
  if (appointmentState === "DONE") {
    return "grey";
  }
  return "white";
});

async function changeAppointmentState(newState) {
  loading.value = true;
  let token = await auth.getAccessTokenSilently();
  await appointmentsStore.updateAppointmentState(
    props.appointment.appointmentId,
    { state: newState },
    token
  );
  loading.value = false;
}
</script>
