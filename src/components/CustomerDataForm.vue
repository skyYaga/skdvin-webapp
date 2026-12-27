<template>
  <div>
    <v-form
      ref="form"
      v-model="valid"
    >
      <v-container class="px-0">
        <h3 class="text-subtitle-1 font-weight-bold mb-2">
          {{ $t("contactData") }}
        </h3>
        <v-row>
          <v-col>
            <v-text-field
              v-model="customer.firstName"
              :label="$t('firstName')"
              autocomplete="given-name"
              :rules="nameRules"
              required
            />
          </v-col><v-col>
            <v-text-field
              v-model="customer.lastName"
              :label="$t('lastName')"
              autocomplete="family-name"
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
              autocomplete="tel"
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
              autocomplete="email"
              :label="$t('email.email')"
              :rules="emailRules"
              required
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="5"
            sm="4"
            lg="3"
          >
            <v-text-field
              v-model="customer.zip"
              :label="$t('zip')"
              autocomplete="postal-code"
              :rules="zipRules"
              required
            />
          </v-col><v-col>
            <v-text-field
              v-model="customer.city"
              :label="$t('city')"
              autocomplete="address-level2"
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
        <div
          v-if="buttonVisible"
          class="d-flex align-center ga-2 mt-4"
        >
          <v-btn
            variant="text"
            prepend-icon="mdi-chevron-left"
            @click="back"
          >
            {{ $t("back") }}
          </v-btn>
          <v-spacer />
          <v-btn
            color="primary"
            size="large"
            append-icon="mdi-chevron-right"
            @click="validate"
          >
            {{ $t("continue") }}
          </v-btn>
        </div>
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
import {
  nameRules as sharedNameRules,
  telRules as sharedTelRules,
  zipRules as sharedZipRules,
} from "../shared/rules";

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

const i18n = useI18n();
const { t } = i18n;
const auth = useAuth0();

const adminBooking = ref(false);
const valid = ref(false);
const form = ref(null);
const jumperDetails = ref([]);

const nameRules = sharedNameRules(i18n);
const zipRules = sharedZipRules(i18n);
const telRules = sharedTelRules(i18n);
// Deliberately lenient: customers may use addresses the strict shared regex
// rejects (e.g. umlaut domains). The confirmation email catches typos.
const emailRules = [
  (v) => !!v || t("rules.emailNeeded"),
  (v) => /.+@.+\..+/.test(v) || t("rules.emailValid"),
];

const tandemSize = computed(() => props.appointment.tandem);
const customer = computed(() => props.appointment.customer);
const isAdminOrModerator = computed(() => roleUtil.isAdminOrModerator(auth));

function back() {
  onCustomerDataFilled();
  emit("on-customer-data-back", customer.value);
}

async function validate() {
  const { valid, errors } = await form.value.validate();
  if (valid) {
    onCustomerDataFilled();
    emit("on-customer-data-continue", customer.value);
    return true;
  }
  focusFirstError(errors);
  return false;
}

// On a long form the error may be off screen: take the user to it.
function focusFirstError(errors) {
  const id = errors?.[0]?.id;
  if (id != null) document.getElementById(String(id))?.focus();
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
