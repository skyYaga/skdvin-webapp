<template>
  <v-container fluid>
    <div v-if="loading">
      <v-row>
        <v-alert type="info">
          <v-progress-circular indeterminate />
          {{ message }}
        </v-alert>
      </v-row>
    </div>
    <div v-if="!loading && authorized">
      <v-row>
        <h1>{{ $t("videoflyer.videoflyer") }}</h1>
      </v-row>
      <v-row>
        <v-col>
          <VideoflyerList
            :loading="loading"
            :videoflyer="getVideoflyers"
            @handle-assign-click="videoflyerSelected"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <VideoflyerAssignPanel
            v-if="showAssignmentPanel"
            :videoflyer="selectedVideoflyer"
          />
        </v-col>
      </v-row>
    </div>
    <div v-if="!loading && !authorized">
      <v-row>
        <v-alert type="error">
          {{ message }}
        </v-alert>
      </v-row>
    </div>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useAuth0 } from "@auth0/auth0-vue";
import { useVideoflyerStore } from "@/stores/videoflyer";
import VideoflyerList from "../components/VideoflyerList.vue";
import VideoflyerAssignPanel from "../components/VideoflyerAssignPanel.vue";

const auth = useAuth0();
const videoflyerStore = useVideoflyerStore();

const loading = ref(false);
const authorized = ref(false);
const message = ref("");
const selectedVideoflyer = ref({});
const showAssignmentPanel = ref(false);

const getVideoflyers = computed(() => {
  return JSON.parse(JSON.stringify(videoflyerStore.videoflyers));
});

async function loadVideoflyer() {
  await videoflyerStore.getVideoflyer(await auth.getAccessTokenSilently());
}

function videoflyerSelected(tm) {
  selectedVideoflyer.value = tm;
  showAssignmentPanel.value = true;
}

onMounted(async () => {
  loading.value = true;
  await loadVideoflyer();
  loading.value = false;
  authorized.value = true;
});
</script>
