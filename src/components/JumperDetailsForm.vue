<template>
  <div>
    <h3>{{ $t("jumperHeading", { num: jumperNum }) }}</h3>
    <v-row>
      <v-col
        cols="6"
        :lg="4"
      >
        <v-text-field
          v-model="jumper.firstName"
          :label="$t('firstName')"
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
          :rules="nameRules"
          required
        />
      </v-col>
      <v-col
        cols="6"
        :lg="4"
      >
        <v-menu
          ref="menuRef"
          v-model="menu"
          :close-on-content-click="false"
          transition="scale-transition"
          min-width="290px"
        >
          <template #activator="{ props: activatorProps }">
            <v-text-field
              v-model="getDate"
              :rules="dateOfBirthRules"
              :label="$t('dateOfBirth')"
              readonly
              required
              v-bind="activatorProps"
            >
              <template
                v-if="isAdmin"
                #append
              >
                <v-icon
                  color="red"
                  @click="removeJumper"
                >
                  mdi-minus-circle
                </v-icon>
              </template>
            </v-text-field>
          </template>
          <v-date-picker
            ref="picker"
            v-model="jumper.dateOfBirth"
            v-model:view-mode="viewMode"
            :max="maxDate14years"
            min="1920-01-01"
            :locale="$i18n.locale"
            @update:model-value="handleDateChange"
          />
        </v-menu>
      </v-col>
    </v-row>
    <v-row class="mt-n10">
      <v-col
        v-if="!isAdmin"
        cols="6"
        :lg="4"
      >
        <v-checkbox
          v-model="weightConfirmed"
          :label="$t('weightMax90')"
          :rules="weightRules"
        />
      </v-col><v-col
        v-if="!isAdmin"
        cols="6"
        :lg="4"
      >
        <v-checkbox
          v-model="sizeConfirmed"
          :label="$t('sizeMax190')"
          :rules="sizeRules"
        />
      </v-col><v-col
        cols="6"
        :lg="4"
      >
        <v-checkbox
          v-model="jumper.voucher"
          :label="$t('voucher.voucher')"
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
          text
          type="error"
          prominent
        >
          <div class="title">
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
import { ref, computed, watch, onMounted } from "vue";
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

const { t, d } = useI18n();
const auth = useAuth0();
const settingsStore = useSettingsStore();

const jumper = ref({
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  voucher: false,
});

const weightConfirmed = ref(false);
const sizeConfirmed = ref(false);
const menu = ref(false);
const viewMode = ref("month");
const menuRef = ref(null);

const nameRules = [
  (v) => !!v || t("rules.fieldHasToBeFilled"),
  (v) => (v && v.length <= 40) || t("rules.max40Chars"),
];

const weightRules = [(v) => !!v || t("rules.weight")];
const sizeRules = [(v) => !!v || t("rules.size")];
const dateOfBirthRules = [(v) => !!v || t("rules.dateOfBirthNeeded")];

const settings = computed(() => settingsStore);

const maxDate14years = computed(() => {
  return DateTime.now()
    .minus({ years: 14 })
    .toJSDate()
    .toISOString()
    .substr(0, 10);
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

const getDate = computed(() => {
  if (
    typeof jumper.value.dateOfBirth === "undefined" ||
    jumper.value.dateOfBirth === "" ||
    jumper.value.dateOfBirth === null
  ) {
    return "";
  }

  // Handle different date formats from v-date-picker
  let jsDate;
  if (jumper.value.dateOfBirth instanceof Date) {
    jsDate = jumper.value.dateOfBirth;
  } else if (typeof jumper.value.dateOfBirth === 'string') {
    const luxonDate = DateTime.fromISO(jumper.value.dateOfBirth);
    if (!luxonDate.isValid) {
      return "";
    }
    jsDate = luxonDate.toJSDate();
  } else {
    return "";
  }

  return d(jsDate, "dateYearMonthDayShort");
});

const isAdmin = computed(() => roleUtil.isAdmin(auth));

watch(menu, (val) => {
  val && setTimeout(() => (viewMode.value = "year"));
});

watch(() => props.bookedJumper, (newJumper) => {
  jumper.value = newJumper;
});

onMounted(() => {
  if (props.bookedJumper != null) {
    jumper.value = props.bookedJumper;
  }
});

function handleDateChange(date) {
  // Normalize date to ISO string format for consistent storage
  if (date instanceof Date) {
    jumper.value.dateOfBirth = DateTime.fromJSDate(date).toISODate();
  } else if (typeof date === 'string') {
    // Already a string, ensure it's valid
    const luxonDate = DateTime.fromISO(date);
    if (luxonDate.isValid) {
      jumper.value.dateOfBirth = luxonDate.toISODate();
    }
  }
  menu.value = false;
}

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
