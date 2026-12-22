<template>
  <v-form>
    <v-row>
      <v-col
        cols="12"
        sm="6"
        md="3"
        lg="2"
      >
        <v-select
          v-model="tandemCount"
          :items="items"
          :label="$t('tandem.count')"
          type="number"
          required
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        md="3"
        lg="2"
      >
        <v-btn
          color="primary"
          :disabled="loading"
          :loading="loading"
          @click="searchGroupSlots()"
        >
          {{ $t("search") }}
        </v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script setup>
import { ref } from "vue";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";

const auth = useAuth0();
const appointmentsStore = useAppointmentsStore();

const loading = ref(false);
const tandemCount = ref(1);
const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

async function searchGroupSlots() {
  loading.value = true;
  await appointmentsStore.getGroupSlots(
    { tandem: tandemCount.value },
    await auth.getAccessTokenSilently()
  );
  loading.value = false;
}
</script>
