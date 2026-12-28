<template>
  <div class="d-flex align-center">
    <!-- reflects the current state; choosing another one changes it -->
    <v-btn-toggle
      :model-value="state"
      :aria-label="$t('appointmentState.label', { name: customerName })"
      role="group"
      density="compact"
      variant="outlined"
      color="primary"
      divided
      mandatory
      :disabled="loading"
      @update:model-value="changeAppointmentState"
    >
      <v-btn
        v-for="option in stateOptions"
        :key="option"
        :value="option"
        size="small"
        :aria-pressed="state === option ? 'true' : 'false'"
      >
        {{ $t(`appointmentState.${option}`) }}
      </v-btn>
    </v-btn-toggle>
    <v-progress-circular
      v-if="loading"
      indeterminate
      size="18"
      width="2"
      class="ml-2"
      :aria-label="$t('loading')"
    />
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";
import { useNotify } from "@/composables/useNotify";

const props = defineProps({
  appointment: { type: Object, required: true },
});

// staff move appointments between these; UNCONFIRMED is set by the system
const stateOptions = ["CONFIRMED", "ACTIVE", "DONE"];

const { t } = useI18n();
const auth = useAuth0();
const appointmentsStore = useAppointmentsStore();
const notify = useNotify();

const loading = ref(false);
const state = computed(() => props.appointment.state || "CONFIRMED");
const customerName = computed(() =>
  `${props.appointment.customer?.firstName ?? ""} ${props.appointment.customer?.lastName ?? ""}`.trim(),
);

// The store shows the new state at once and goes back if the API refuses.
async function changeAppointmentState(newState) {
  if (!newState || newState === state.value) return;
  loading.value = true;
  try {
    const token = await auth.getAccessTokenSilently();
    const error = await appointmentsStore.updateAppointmentState(
      props.appointment.appointmentId,
      { state: newState },
      token,
    );
    if (error) notify.error(t("appointmentState.changeError"));
  } finally {
    loading.value = false;
  }
}

defineExpose({ changeAppointmentState });
</script>
