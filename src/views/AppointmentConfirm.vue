<template>
  <ResultPage
    v-if="noEmail"
    type="success"
    :title="$t('appointment.booking.success')"
  >
    <template #actions>
      <v-btn
        color="primary"
        :to="{ name: 'appointments' }"
      >
        {{ $t("result.toAppointments") }}
      </v-btn>
      <v-btn
        variant="text"
        :to="{ name: 'home' }"
      >
        {{ $t("result.toHome") }}
      </v-btn>
    </template>
  </ResultPage>
  <ResultPage
    v-else-if="!getMessage"
    type="info"
    :title="$t('almostdone')"
  >
    <!-- eslint-disable-next-line vue/no-v-html -->
    <p v-html="$t('appointment.confirmation.message')" />
    <p class="text-body-2 text-medium-emphasis mt-4">
      {{ $t("result.spamHint") }}
    </p>
    <template #actions>
      <v-btn
        variant="text"
        :to="{ name: 'home' }"
      >
        {{ $t("result.toHome") }}
      </v-btn>
    </template>
  </ResultPage>
  <!-- legacy links with ?message=…: booking errors are now shown in the form -->
  <ResultPage
    v-else
    type="error"
    :title="$t('error.occurred')"
  >
    <!-- eslint-disable-next-line vue/no-v-html -->
    <p v-html="$t('appointment.booking.error')" />
    <p class="mt-2">
      {{ getMessage }}
    </p>
    <template #actions>
      <v-btn
        color="primary"
        :to="{ name: 'home' }"
      >
        {{ $t("result.toHome") }}
      </v-btn>
    </template>
  </ResultPage>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import ResultPage from "@/components/ResultPage.vue";

const route = useRoute();
// Query values are strings after navigation ("true"/"false"), never booleans.
const noEmail = computed(() => route.query.noemail === "true");
const getMessage = computed(() => route.query.message);
</script>
