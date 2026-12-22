<template>
  <v-container
    fluid
    :style="{
      background:
        'center top no-repeat fixed url(' +
        backgroundImage +
        ')',
      backgroundSize: 'cover',
      height: '100%',
    }"
  >
    <v-alert :type="alertType">
      <v-progress-circular v-if="!loaded" indeterminate></v-progress-circular>
      {{ message }}<br />
      {{ error }}
    </v-alert>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAppointmentsStore } from "@/stores/appointments";
import backgroundImage from "@/assets/tandem-background.jpeg";

const route = useRoute();
const { t } = useI18n();
const appointmentsStore = useAppointmentsStore();

const message = ref("");
const error = ref("");
const loaded = ref(false);
const alertType = ref("info");

const getId = computed(() => route.query.id);
const getToken = computed(() => route.query.token);

async function verifyAppointment() {
  message.value = t("appointment.verify");
  error.value = await appointmentsStore.verifyAppointment(
    getId.value,
    getToken.value
  );

  loaded.value = true;

  if (error.value === "") {
    message.value = t("appointment.confirmation.success");
    alertType.value = "success";
  } else {
    message.value = t("appointment.confirmation.error");
    alertType.value = "error";
  }
}

onMounted(async () => {
  await verifyAppointment();
});
</script>
