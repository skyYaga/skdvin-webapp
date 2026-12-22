<template>
  <v-container>
    <v-row
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpVideoflyer.firstName"
          :label="$t('firstName')"
          :rules="nameRulesComputed"
          required
          @update:model-value="updateVideoflyer()"
        ></v-text-field></v-col
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpVideoflyer.lastName"
          :label="$t('lastName')"
          :rules="nameRulesComputed"
          required
          @update:model-value="updateVideoflyer()"
        ></v-text-field></v-col
    ></v-row>
    <v-row
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpVideoflyer.tel"
          type="tel"
          :label="$t('tel')"
          :rules="telRules"
          @update:model-value="updateVideoflyer()"
        ></v-text-field></v-col
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpVideoflyer.email"
          type="email"
          :label="$t('email.email')"
          :rules="emailRules"
          @update:model-value="updateVideoflyer()"
        ></v-text-field></v-col
    ></v-row>
    <v-row
      ><v-col :lg="6"
        ><v-checkbox
          v-model="tmpVideoflyer.picAndVid"
          :label="$t('picAndVid.picAndVid')"
          @update:model-value="updateVideoflyer()"
        ></v-checkbox
      ></v-col>
      <v-col :lg="6"
        ><v-checkbox
          v-model="tmpVideoflyer.favorite"
          :label="$t('favorite')"
          @update:model-value="updateVideoflyer()"
        ></v-checkbox></v-col
    ></v-row>
  </v-container>
</template>

<script setup>
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  telRulesOptional,
  emailRulesOptional,
  nameRules,
} from "../shared/rules";

const props = defineProps({
  videoflyer: {
    type: Object,
    default: () => ({
      firstName: "",
      lastName: "",
      email: "",
      tel: "",
      picAndVid: false,
      favorite: false,
    }),
  },
});

const emit = defineEmits(["update-videoflyer"]);

const i18n = useI18n();

const nameRulesComputed = nameRules(i18n);
const emailRules = emailRulesOptional(i18n);
const telRules = telRulesOptional(i18n);
const tmpVideoflyer = ref(JSON.parse(JSON.stringify(props.videoflyer)));

watch(() => props.videoflyer, (val) => {
  tmpVideoflyer.value = JSON.parse(JSON.stringify(val));
});

function updateVideoflyer() {
  emit("update-videoflyer", tmpVideoflyer.value);
}
</script>
