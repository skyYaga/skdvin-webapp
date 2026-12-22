<template>
  <v-container fluid>
    <v-form>
      <v-card
        ><v-card-title>{{ $t("settings.common") }}</v-card-title
        ><v-card-text>
          <v-row>
            <v-col cols="12">
              <v-select
                v-model="tmpCommonSettings.selfAssignmentMode"
                :label="$t('selfassignment.mode')"
                :items="selfassignmentItems"
                @update:model-value="updateCommonSettings()"
              ></v-select
            ></v-col>
            <v-col cols="12">
              <v-checkbox
                v-model="tmpCommonSettings.picAndVidEnabled"
                :label="$t('picAndVid.enabled')"
                @update:model-value="updateCommonSettings()"
              ></v-checkbox
            ></v-col> </v-row></v-card-text
      ></v-card>
    </v-form>
  </v-container>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  commonSettings: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(['update-common-settings']);

const { t } = useI18n();

const tmpCommonSettings = ref(JSON.parse(JSON.stringify(props.commonSettings)));
const selfassignmentItems = ref([
  { title: t("selfassignment.readonly"), value: "READONLY" },
  { title: t("selfassignment.nodelete"), value: "NODELETE" },
  { title: t("selfassignment.write-delete"), value: "WRITE_DELETE" },
]);

const updateCommonSettings = () => {
  emit("update-common-settings", tmpCommonSettings.value);
};

watch(
  () => props.commonSettings,
  (val) => {
    tmpCommonSettings.value = JSON.parse(JSON.stringify(val));
  }
);
</script>
