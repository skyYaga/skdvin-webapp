<template>
  <v-container fluid>
    <v-form>
      <v-card
        ><v-card-title>{{ $t("settings.admin") }}</v-card-title
        ><v-card-text>
          <v-row>
            <v-col cols="2">
              <v-text-field
                v-model="tmpAdminSettings.tandemsFrom"
                :label="$t('from')"
                placeholder="HH:MM"
                @update:model-value="updateAdminSettings()"
              ></v-text-field>
            </v-col>
            <v-col cols="2">
              <v-text-field
                v-model="tmpAdminSettings.tandemsTo"
                :label="$t('to')"
                placeholder="HH:MM"
                @update:model-value="updateAdminSettings()"
              ></v-text-field>
            </v-col>
            <v-col cols="2">
              <v-select
                v-model="tmpAdminSettings.interval"
                :items="sequences"
                :label="$t('interval')"
                @update:model-value="updateAdminSettings()"
              ></v-select>
            </v-col> </v-row
          ><v-row>
            <v-col cols="3">
              <v-select
                v-model="tmpAdminSettings.tandemCount"
                :items="counts"
                :label="$t('tandem.tandems')"
                :rules="[lessVideoThanTandemRule]"
                @update:model-value="updateAdminSettings()"
              ></v-select>
            </v-col>
            <v-col cols="3">
              <v-select
                v-model="tmpAdminSettings.picOrVidCount"
                :items="countsZero"
                :label="$t('picOrVid.picOrVid')"
                :rules="[
                  lessVideoThanTandemRule,
                  lessPicAndVidThanPicOrVidRule,
                ]"
                @update:model-value="updateAdminSettings()"
              ></v-select>
            </v-col>
            <v-col cols="3">
              <v-select
                v-model="tmpAdminSettings.picAndVidCount"
                :items="countsZero"
                :label="$t('picAndVid.picAndVid')"
                :rules="[
                  lessVideoThanTandemRule,
                  lessPicAndVidThanPicOrVidRule,
                ]"
                @update:model-value="updateAdminSettings()"
              ></v-select>
            </v-col>
            <v-col cols="3">
              <v-select
                v-model="tmpAdminSettings.handcamCount"
                :items="countsZero"
                :label="$t('handcam.handcam')"
                :rules="[lessVideoThanTandemRule]"
                @update:model-value="updateAdminSettings()"
              ></v-select>
            </v-col>
            <v-col cols="12"
              ><v-text-field
                v-model="tmpAdminSettings.bccMail"
                :label="$t('email.bcc')"
                @update:model-value="updateAdminSettings()"
              ></v-text-field></v-col></v-row></v-card-text
      ></v-card>
    </v-form>
  </v-container>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  adminSettings: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(['update-admin-settings']);

const { t } = useI18n();

const sequences = ref(["0:30", "1:00", "1:30", "2:00", "2:30"]);
const tmpAdminSettings = ref(JSON.parse(JSON.stringify(props.adminSettings)));

const counts = computed(() => {
  return [...Array(11).keys()].filter((key) => key > 0);
});

const countsZero = computed(() => {
  return [...Array(11).keys()];
});

const updateAdminSettings = () => {
  emit("update-admin-settings", tmpAdminSettings.value);
};

const lessVideoThanTandemRule = () => {
  if (
    tmpAdminSettings.value.tandem < tmpAdminSettings.value.picOrVid ||
    tmpAdminSettings.value.tandem < tmpAdminSettings.value.picAndVid ||
    tmpAdminSettings.value.tandem < tmpAdminSettings.value.handcam
  ) {
    return t("rules.moreVideoThanTandemSlots");
  }
  return true;
};

const lessPicAndVidThanPicOrVidRule = () => {
  if (tmpAdminSettings.value.picOrVid < tmpAdminSettings.value.picAndVid) {
    return t("rules.morePicAndVidThanPicOrVidSlots");
  }
  return true;
};

watch(
  () => props.adminSettings,
  (val) => {
    tmpAdminSettings.value = JSON.parse(JSON.stringify(val));
  }
);
</script>
