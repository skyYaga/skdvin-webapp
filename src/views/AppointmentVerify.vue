<template>
  <ResultPage
    :type="loaded ? alertType : 'loading'"
    :title="message"
  >
    <p v-if="loaded && alertType === 'success'">
      {{ $t("result.verified") }}
    </p>
    <p v-if="error">
      {{ error }}
    </p>
    <template
      v-if="loaded"
      #actions
    >
      <v-btn
        :color="alertType === 'success' ? undefined : 'primary'"
        :variant="alertType === 'success' ? 'text' : 'flat'"
        :to="{ name: 'home' }"
      >
        {{ $t("result.toHome") }}
      </v-btn>
    </template>
  </ResultPage>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAppointmentsStore } from "@/stores/appointments";
import ResultPage from "@/components/ResultPage.vue";

const route = useRoute();
const { t } = useI18n();
const appointmentsStore = useAppointmentsStore();

const message = ref(t("appointment.verify"));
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
