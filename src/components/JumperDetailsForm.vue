<template>
  <div class="jumper-details mb-6">
    <h3 class="text-subtitle-1 font-weight-bold mb-2">
      {{ $t("jumperHeading", { num: jumperNum }) }}
    </h3>
    <v-row>
      <v-col
        cols="6"
        :lg="4"
      >
        <v-text-field
          v-model="jumper.firstName"
          :label="$t('firstName')"
          :autocomplete="jumperNum === 1 ? 'given-name' : 'off'"
          :rules="nameRules"
          required
        />
      </v-col><v-col
        cols="6"
        :lg="4"
      >
        <v-text-field
          v-model="jumper.lastName"
          :label="$t('lastName')"
          :autocomplete="jumperNum === 1 ? 'family-name' : 'off'"
          :rules="nameRules"
          required
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        lg="4"
      >
        <!-- native date input: wheel/calendar on phones, typeable on desktop;
             the value is always an ISO date (YYYY-MM-DD) -->
        <v-text-field
          v-model="jumper.dateOfBirth"
          type="date"
          :rules="dateOfBirthRules"
          :label="$t('dateOfBirth')"
          :min="minDate"
          :max="maxDate14years"
          :autocomplete="jumperNum === 1 ? 'bday' : 'off'"
          required
        >
          <template
            v-if="isAdmin"
            #append
          >
            <v-btn
              icon="mdi-minus-circle"
              variant="text"
              color="error"
              density="comfortable"
              :aria-label="$t('a11y.removeJumper', { num: jumperNum })"
              @click.stop="removeJumper"
            />
          </template>
        </v-text-field>
      </v-col>
    </v-row>
    <v-row class="mt-0">
      <v-col
        v-if="!isAdmin"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-checkbox
          v-model="weightConfirmed"
          :label="$t('weightMax90')"
          :rules="weightRules"
          hide-details="auto"
        />
      </v-col><v-col
        v-if="!isAdmin"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-checkbox
          v-model="sizeConfirmed"
          :label="$t('sizeMax190')"
          :rules="sizeRules"
          hide-details="auto"
        />
      </v-col><v-col
        cols="12"
        sm="6"
        lg="4"
      >
        <v-checkbox
          v-model="jumper.voucher"
          :label="$t('voucher.voucher')"
          hide-details="auto"
        >
          <template #append>
            <InfoDialog
              :heading="$t('voucher.voucher')"
              :text="$t('voucher.info')"
            />
          </template>
        </v-checkbox>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-alert
          v-if="!isAdmin && isMinor"
          type="warning"
          prominent
        >
          <div class="text-h6">
            {{ $t("minors") }}
          </div>
          <i18n-t
            keypath="transportationHint"
            tag="div"
          >
            <template #url>
              <a
                :href="
                  settings.commonSettings.dropzone.transportationAgreementUrl
                "
                target="_blank"
                rel="noopener noreferrer"
              >{{ $t("transportationAgreement.download") }}</a>
            </template>
          </i18n-t>
        </v-alert>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { DateTime } from "luxon";
import { roleUtil } from "../shared/roles";
import { useSettingsStore } from "@/stores/settings";
import InfoDialog from "./InfoDialog.vue";

const props = defineProps({
  jumperNum: {
    type: Number,
    default: 0,
  },
  bookedJumper: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(["on-remove-jumper"]);

const { t } = useI18n();
const auth = useAuth0();
const settingsStore = useSettingsStore();

const emptyJumper = () => ({
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  voucher: false,
});

// Start from the booked jumper (when going back to this step) on top of
// empty values. Replacing the fields after mount would count as input for
// Vuetify and show "required" errors before the user typed anything.
const jumper = ref({ ...emptyJumper(), ...(props.bookedJumper ?? {}) });

const weightConfirmed = ref(false);
const sizeConfirmed = ref(false);

const nameRules = [
  (v) => !!v || t("rules.fieldHasToBeFilled"),
  (v) => (v && v.length <= 40) || t("rules.max40Chars"),
];

const weightRules = [(v) => !!v || t("rules.weight")];
const sizeRules = [(v) => !!v || t("rules.size")];
const minDate = "1920-01-01";
const dateOfBirthRules = [
  (v) => !!v || t("rules.dateOfBirthNeeded"),
  (v) => {
    const dob = DateTime.fromISO(v);
    return (dob.isValid && v >= minDate && dob <= DateTime.now()) || t("rules.dateOfBirthInvalid");
  },
  (v) => DateTime.fromISO(v).plus({ years: 14 }) <= DateTime.now() || t("rules.minAge14"),
];

const settings = computed(() => settingsStore);

const maxDate14years = computed(() => {
  return DateTime.now()
    .minus({ years: 14 })
    .toISODate();
});

const isMinor = computed(() => {
  if (
    typeof jumper.value.dateOfBirth !== "undefined" &&
    jumper.value.dateOfBirth !== ""
  ) {
    if (
      DateTime.fromISO(jumper.value.dateOfBirth).plus({ years: 18 }) >
      DateTime.now()
    ) {
      return true;
    }
  }
  return false;
});


const isAdmin = computed(() => roleUtil.isAdmin(auth));


watch(
  () => props.bookedJumper,
  (newJumper) => {
    if (newJumper && Object.keys(newJumper).length > 0) {
      jumper.value = { ...emptyJumper(), ...newJumper };
    }
  }
);


function getJumper() {
  return jumper.value;
}

function removeJumper() {
  emit("on-remove-jumper", props.jumperNum);
}

defineExpose({
  getJumper,
});
</script>
