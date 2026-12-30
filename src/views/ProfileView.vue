<template>
  <v-container fluid>
    <PageHeader :title="$t('profile')" :subtitle="auth.user.value?.email" />
    <v-row v-if="!loading && tmError">
      <v-col>
        <v-alert type="warning">
          {{ $t("tandemmaster.loadMeError") }}
        </v-alert>
      </v-col>
    </v-row>
    <v-row v-if="!loading && !tmError && isTandemmaster">
      <v-col>
        <TandemmasterAssignPanel
          :tandemmaster="tandemmaster"
          :self-assign="true"
          :self-assignment-mode="
            settingsStore.commonSettings.selfAssignmentMode
          "
        />
      </v-col>
    </v-row>
    <v-row v-if="!loading && vfError">
      <v-col>
        <v-alert type="warning">
          {{ $t("videoflyer.loadMeError") }}
        </v-alert>
      </v-col>
    </v-row>
    <v-row v-if="!loading && !vfError && isVideoflyer">
      <v-col>
        <VideoflyerAssignPanel
          :videoflyer="videoflyer"
          :self-assign="true"
          :self-assignment-mode="
            settingsStore.commonSettings.selfAssignmentMode
          "
        />
      </v-col>
    </v-row>

    <v-row>
      <v-col>
        <v-card>
          <v-card-title tag="h2" class="text-title-large">
            {{ $t("roles") }} </v-card-title><v-card-text>
            <ul>
              <li
                v-for="role in auth.user.value?.['https://skdv.in/roles']"
                :key="role"
              >
                {{ $te(`roleNames.${role}`) ? $t(`roleNames.${role}`) : role }}
              </li>
            </ul>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import PageHeader from "@/components/PageHeader.vue";
import { ref, computed, onMounted } from "vue";
import { useAuth0 } from "@auth0/auth0-vue";
import { roleUtil } from "../shared/roles";
import { useSettingsStore } from "@/stores/settings";
import { useTandemmasterStore } from "@/stores/tandemmaster";
import { useVideoflyerStore } from "@/stores/videoflyer";
import VideoflyerAssignPanel from "../components/VideoflyerAssignPanel.vue";
import TandemmasterAssignPanel from "../components/TandemmasterAssignPanel.vue";

const auth = useAuth0();
const settingsStore = useSettingsStore();
const tandemmasterStore = useTandemmasterStore();
const videoflyerStore = useVideoflyerStore();

const loading = ref(true);
const tandemmaster = ref({});
const tmError = ref(false);
const videoflyer = ref({});
const vfError = ref(false);

const isTandemmaster = computed(() => {
  return roleUtil.isTandemmaster(auth);
});

const isVideoflyer = computed(() => {
  return roleUtil.isVideoflyer(auth);
});

const loadTandemmaster = async () => {
  let result = await tandemmasterStore.getMeTandemmaster(
    await auth.getAccessTokenSilently(),
  );

  if (!result.success) {
    tmError.value = true;
  } else {
    tandemmaster.value = result.payload;
  }
};

const loadVideoflyer = async () => {
  let result = await videoflyerStore.getMeVideoflyer(
    await auth.getAccessTokenSilently(),
  );
  if (!result.success) {
    vfError.value = true;
  } else {
    videoflyer.value = result.payload;
  }
};

onMounted(async () => {
  if (isTandemmaster.value) {
    await loadTandemmaster();
  }
  if (isVideoflyer.value) {
    await loadVideoflyer();
  }
  loading.value = false;
});
</script>
