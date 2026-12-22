<template>
  <v-container>
    <v-row
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpTandemmaster.firstName"
          :label="$t('firstName')"
          :rules="nameRulesComputed"
          required
          @update:model-value="updateTandemmaster()"
        ></v-text-field></v-col
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpTandemmaster.lastName"
          :label="$t('lastName')"
          :rules="nameRulesComputed"
          required
          @update:model-value="updateTandemmaster()"
        ></v-text-field></v-col
    ></v-row>
    <v-row
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpTandemmaster.tel"
          type="tel"
          :label="$t('tel')"
          :rules="telRules"
          @update:model-value="updateTandemmaster()"
        ></v-text-field></v-col
      ><v-col :lg="6"
        ><v-text-field
          v-model="tmpTandemmaster.email"
          type="email"
          :label="$t('email.email')"
          :rules="emailRules"
          @update:model-value="updateTandemmaster()"
        ></v-text-field></v-col
    ></v-row>
    <v-row
      ><v-col :lg="6"
        ><v-checkbox
          v-model="tmpTandemmaster.handcam"
          :label="$t('handcam.handcam')"
          @update:model-value="updateTandemmaster()"
        ></v-checkbox
      ></v-col>
      <v-col :lg="6"
        ><v-checkbox
          v-model="tmpTandemmaster.favorite"
          :label="$t('favorite')"
          @update:model-value="updateTandemmaster()"
        ></v-checkbox
      ></v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  nameRules,
  emailRulesOptional,
  telRulesOptional,
} from "../shared/rules";

const props = defineProps({
  tandemmaster: {
    type: Object,
    default: () => ({
      firstName: "",
      lastName: "",
      email: "",
      tel: "",
      handcam: false,
    }),
  },
});

const emit = defineEmits(["update-tandemmaster"]);

const i18n = useI18n();

const nameRulesComputed = nameRules(i18n);
const telRules = telRulesOptional(i18n);
const emailRules = emailRulesOptional(i18n);
const tmpTandemmaster = ref(JSON.parse(JSON.stringify(props.tandemmaster)));

watch(() => props.tandemmaster, (val) => {
  tmpTandemmaster.value = JSON.parse(JSON.stringify(val));
});

function updateTandemmaster() {
  emit("update-tandemmaster", tmpTandemmaster.value);
}
</script>
