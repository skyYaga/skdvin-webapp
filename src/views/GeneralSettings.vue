<template>
  <v-container fluid>
    <v-snackbar
      v-model="showHint"
      :color="hintColor"
      :timeout="5000"
    >
      {{ hintText }}
      <v-btn
        variant="text"
        @click="showHint = false"
      >
        {{ $t("ok") }}
      </v-btn>
    </v-snackbar><v-row>
      <v-col>
        <h1>{{ $t("settings.settings") }}</h1>
      </v-col>
    </v-row><v-row>
      <v-col>
        <AdminSettingsPanel
          :admin-settings="tmpSettings.adminSettings"
          @update-admin-settings="updateAdminSettings"
        />
      </v-col>
    </v-row><v-row>
      <v-col>
        <CommonSettingsPanel
          :common-settings="tmpSettings.commonSettings"
          @update-common-settings="updateCommonSettings"
        />
      </v-col>
    </v-row><v-row>
      <v-col>
        <LanguageSettingsPanel
          :language-settings="tmpSettings.languageSettings"
          @update-language-settings="updateLanguageSettings"
        />
      </v-col>
    </v-row><v-row>
      <v-spacer /><v-btn
        color="primary"
        :loading="loading"
        :disabled="loading"
        @click="saveSettings"
      >
        {{ $t("save") }}
      </v-btn>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useSettingsStore } from "@/stores/settings";
import AdminSettingsPanel from "../components/settings/AdminSettingsPanel.vue";
import LanguageSettingsPanel from "../components/settings/LanguageSettingsPanel.vue";
import CommonSettingsPanel from "../components/settings/CommonSettingsPanel.vue";

const { t } = useI18n();
const auth = useAuth0();
const settingsStore = useSettingsStore();

const showHint = ref(false);
const hintText = ref("");
const hintColor = ref("");
const loading = ref(true);
const tmpSettings = ref({
  adminSettings: {
    tandemsFrom: "10:00",
    tandemsTo: "18:00",
    interval: "1:30",
    tandemCount: 5,
    picOrVidCount: 2,
    picAndVidCount: 0,
    handcamCount: 0,
  },
  languageSettings: {
    de: {
      dropzone: {
        name: "Beispiel DZ",
        priceListUrl: "https://example.com",
      },
      faq: [
        {
          id: 1,
          question: "Beispielfrage 1?",
          answer: "Beispielantwort 1",
        },
      ],
    },
    en: {
      dropzone: {
        name: "Example DZ",
        priceListUrl: "https://example.com",
      },
      faq: [
        {
          id: 1,
          question: "Example question 1?",
          answer: "Example answer 1",
        },
      ],
    },
  },
});

async function loadSettings() {
  loading.value = true;
  let result = await settingsStore.getSettings(
    await auth.getAccessTokenSilently()
  );
  loading.value = false;
  if (result.payload != null) {
    tmpSettings.value = JSON.parse(JSON.stringify(result.payload));
  }
}

async function loadCommonSettings() {
  await settingsStore.getCommonSettings();
}

async function saveSettings() {
  loading.value = true;
  let result;
  if (tmpSettings.value.id == null) {
    result = await settingsStore.saveSettings(
      tmpSettings.value,
      await auth.getAccessTokenSilently()
    );
  } else {
    result = await settingsStore.updateSettings(
      tmpSettings.value,
      await auth.getAccessTokenSilently()
    );
  }
  if (result.payload != null) {
    tmpSettings.value = JSON.parse(JSON.stringify(result.payload));
  }
  loading.value = false;
  handleHint(result);
}

async function handleHint(result) {
  if (result.success) {
    hintText.value = t("settings.save.successful");
    hintColor.value = "success";
    await loadCommonSettings();
  } else {
    hintText.value = t("settings.save.error");
    hintColor.value = "error";
  }
  showHint.value = true;
}

function updateAdminSettings(adminSettings) {
  tmpSettings.value.adminSettings = adminSettings;
}

function updateCommonSettings(newCommonSettings) {
  tmpSettings.value.commonSettings = newCommonSettings;
}

function updateLanguageSettings(languageSettings) {
  tmpSettings.value.languageSettings = languageSettings;
}

onMounted(async () => {
  await loadSettings();
});
</script>
