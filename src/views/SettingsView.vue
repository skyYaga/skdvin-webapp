<template>
  <v-container>
    <PageHeader :title="$t('settings.settings')" /><v-row>
      <v-col>
        <v-card>
          <v-card-text>{{ settings }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import PageHeader from "@/components/PageHeader.vue";
import { ref, onMounted } from "vue";
import { useAuth0 } from "@auth0/auth0-vue";
import { useSettingsStore } from "@/stores/settings";

const auth = useAuth0();
const settingsStore = useSettingsStore();

const settings = ref({});

async function loadSettings() {
  let result = await settingsStore.getSettings(
    await auth.getAccessTokenSilently(),
  );
  settings.value = result.payload;
}

onMounted(async () => {
  await loadSettings();
});
</script>
