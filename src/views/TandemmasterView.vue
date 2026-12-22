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
        <h1>{{ $t("tandemmaster.tandemmaster") }}</h1>
      </v-row>
      <v-row>
        <v-col>
          <TandemmasterList
            :loading="loading"
            :tandemmaster="getTandemmasters"
            @handle-assign-click="tandemmasterSelected"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <TandemmasterAssignPanel
            v-if="showAssignmentPanel"
            :tandemmaster="selectedTandemmaster"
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
import { useTandemmasterStore } from "@/stores/tandemmaster";
import TandemmasterList from "../components/TandemmasterList.vue";
import TandemmasterAssignPanel from "../components/TandemmasterAssignPanel.vue";

const auth = useAuth0();
const tandemmasterStore = useTandemmasterStore();

const loading = ref(false);
const authorized = ref(false);
const message = ref("");
const selectedTandemmaster = ref({});
const showAssignmentPanel = ref(false);

const getTandemmasters = computed(() => {
  return JSON.parse(JSON.stringify(tandemmasterStore.tandemmasters));
});

async function loadTandemmaster() {
  await tandemmasterStore.getTandemmaster(await auth.getAccessTokenSilently());
}

function tandemmasterSelected(tm) {
  selectedTandemmaster.value = tm;
  showAssignmentPanel.value = true;
}

onMounted(async () => {
  loading.value = true;
  await loadTandemmaster();
  loading.value = false;
  authorized.value = true;
});
</script>
