<template>
  <div>
    <v-form
      ref="form"
      v-model="valid"
    >
      <v-container>
        <v-row>
          <v-col>
            <v-text-field
              v-model="customer.firstName"
              :label="$t('firstName')"
              :rules="nameRules"
              required
            />
          </v-col><v-col>
            <v-text-field
              v-model="customer.lastName"
              :label="$t('lastName')"
              :rules="nameRules"
              required
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-text-field
              v-model="customer.tel"
              type="tel"
              :label="$t('tel')"
              :rules="telRules"
              required
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-text-field
              v-model="customer.email"
              type="email"
              :label="$t('email.email')"
              :rules="emailRules"
              required
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            :lg="2"
            :sm="3"
          >
            <v-text-field
              v-model="customer.zip"
              :label="$t('zip')"
              :rules="zipRules"
              required
            />
          </v-col><v-col>
            <v-text-field
              v-model="customer.city"
              :label="$t('city')"
              :rules="nameRules"
              required
            />
          </v-col>
        </v-row>
        <v-row v-if="isAdminOrModerator">
          <v-col>
            <v-checkbox
              v-model="adminBooking"
              :label="$t('booking.admin')"
            />
          </v-col>
        </v-row>
        <v-row v-if="!adminBooking">
          <v-col>
            <JumperDetailsForm
              v-for="i in tandemSize"
              ref="jumperDetails"
              :key="i"
              :jumper-num="i"
              :booked-jumper="getJumperIfAvailable(i)"
              @on-remove-jumper="removeJumper"
            />
          </v-col>
        </v-row>
        <v-textarea
          v-if="isAdminOrModerator"
          :model-value="appointment.note"
          :label="$t('notes')"
          variant="outlined"
          @update:model-value="updateAppointmentNote"
        />
        <v-row v-if="buttonVisible">
          <v-btn
            class="mr-4"
            @click="back"
          >
            {{ $t("back") }}
          </v-btn><v-spacer /><v-btn
            class="mr-4"
            color="primary"
            @click="validate"
          >
            {{
              $t("continue")
            }}
          </v-btn>
        </v-row>
      </v-container>
    </v-form>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import JumperDetailsForm from "./JumperDetailsForm.vue";
import { roleUtil } from "../shared/roles";

const props = defineProps({
  appointment: {
    type: Object,
    default: () => ({}),
  },
  buttonVisible: {
    type: Boolean,
    default: () => true,
  },
});

const emit = defineEmits([
  "on-customer-data-back",
  "on-customer-data-continue",
  "remove-jumper",
  "update-appointment-note",
]);

const { t } = useI18n();
const auth = useAuth0();

const adminBooking = ref(false);
const valid = ref(false);
const form = ref(null);
const jumperDetails = ref([]);

const nameRules = [
  (v) => !!v || t("rules.fieldHasToBeFilled"),
  (v) => (v && v.length <= 40) || t("rules.max40Chars"),
];

const zipRules = [
  (v) => !!v || t("rules.zipNeeded"),
  (v) => v.length === 5 || t("rules.zip5digit"),
  (v) => !isNaN(v) || t("rules.zipNumbers"),
];

const emailRules = [
  (v) => !!v || t("rules.emailNeeded"),
  (v) => /.+@.+\..+/.test(v) || t("rules.emailValid"),
];

const telRules = [
  (v) => !!v || t("rules.telNeeded"),
  (v) =>
    (v && v.length > 0 && /[0-9 +-]{6,}$/.test(v)) ||
    t("rules.telValid"),
];

const tandemSize = computed(() => props.appointment.tandem);
const customer = computed(() => props.appointment.customer);
const isAdminOrModerator = computed(() => roleUtil.isAdminOrModerator(auth));

function back() {
  onCustomerDataFilled();
  emit("on-customer-data-back", customer.value);
}

async function validate() {
  const { valid } = await form.value.validate();
  if (valid) {
    onCustomerDataFilled();
    emit("on-customer-data-continue", customer.value);
    return true;
  }
  return false;
}

function onCustomerDataFilled() {
  customer.value.jumpers = [];
  if (!adminBooking.value) {
    jumperDetails.value.forEach((jd) => {
      customer.value.jumpers.push(jd.getJumper());
    });
  }
}

function getJumperIfAvailable(i) {
  if (typeof props.appointment?.customer !== "undefined") {
    return props.appointment.customer.jumpers[i - 1];
  }
  return null;
}

function removeJumper(i) {
  emit("remove-jumper", i);
}

function updateAppointmentNote(note) {
  emit("update-appointment-note", note);
}

defineExpose({
  validate,
  adminBooking,
});
</script>
