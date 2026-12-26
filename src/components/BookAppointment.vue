<template>
  <div>
    <v-row>
      <v-col
        cols="12"
        md="5"
      >
        <v-card>
          <v-card-title
            tag="h1"
            class="text-h5 text-wrap"
          >
            {{
              $t("welcome.title", { name: commonSettings.dropzone.name })
            }}
          </v-card-title>
          <v-card-text class="text-body-1">
            <i18n-t keypath="welcome.message">
              <template #mail>
                <a :href="'mailto:' + commonSettings.dropzone.email">{{
                  commonSettings.dropzone.email
                }}</a>
              </template>
              <template #faq>
                <router-link :to="{ name: 'faq' }">
                  {{
                    $t("faq.faq")
                  }}
                </router-link>
              </template>
              <template #br>
                <br>
              </template>
              <template #tel>
                <a :href="'tel:' + telHref(commonSettings.dropzone.mobile)">{{
                  commonSettings.dropzone.mobile
                }}</a>
              </template>
            </i18n-t>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col
        :cols="12"
        :lg="4"
        :md="6"
        :sm="12"
      >
        <v-card>
          <v-card-title
            tag="h2"
            class="text-wrap"
          >
            {{ $t("tandem.book") }}
          </v-card-title>
          <v-card-text>
            <v-form
              ref="form"
              v-model="valid"
              :lazy-validation="lazy"
            >
              <v-select
                v-model="appointment.tandem"
                :items="isAdmin ? itemsAdmin : items"
                :rules="[(v) => !!v || $t('rules.atLeast1Tandem')]"
                :label="$t('tandem.count')"
                :disabled="slots !== null && appointment.selectedTime !== null"
                required
              >
                <template #append>
                  <InfoDialog
                    :heading="$t('tandem.tandem')"
                    :text="$t('tandem.info')"
                  />
                </template>
              </v-select>
              <v-select
                v-model="appointment.picOrVid"
                :items="isAdmin ? itemsAdminZero : itemsZero"
                :rules="rules"
                :label="$t('picOrVid.count')"
                :disabled="slots !== null && appointment.selectedTime !== null"
                required
              >
                <template #append>
                  <InfoDialog
                    :heading="$t('picOrVid.picOrVid')"
                    :text="$t('picOrVid.info')"
                  />
                </template>
              </v-select>
              <v-select
                v-if="commonSettings.picAndVidEnabled"
                v-model="appointment.picAndVid"
                :items="isAdmin ? itemsAdminZero : itemsZero"
                :rules="rules"
                :label="$t('picAndVid.count')"
                :disabled="slots !== null && appointment.selectedTime !== null"
                required
              >
                <template #append>
                  <InfoDialog
                    :heading="$t('picAndVid.picAndVid')"
                    :text="$t('picAndVid.info')"
                  />
                </template>
              </v-select>
              <v-select
                v-model="appointment.handcam"
                :items="isAdmin ? itemsAdminZero : itemsZero"
                :rules="rules"
                :label="$t('handcam.count')"
                :disabled="slots !== null && appointment.selectedTime !== null"
                required
              >
                <template #append>
                  <InfoDialog
                    :heading="$t('handcam.handcam')"
                    :text="$t('handcam.info')"
                  />
                </template>
              </v-select>
              <v-btn
                class="mr-4"
                color="primary"
                :loading="loading"
                :disabled="
                  loading === true ||
                    (slots !== null && appointment.selectedTime !== null)
                "
                @click="searchForSlots"
              >
                {{ $t("search") }}
              </v-btn>
              <v-btn
                v-if="slots !== null && appointment.selectedTime !== null"
                class="mr-4"
                :loading="loading"
                :disabled="loading"
                @click="resetForm"
              >
                {{ $t("reset") }}
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col
        v-if="showSlotSelection"
        id="availableSlotsPanel"
        :cols="12"
        :lg="6"
        :sm="12"
      >
        <v-card>
          <v-card-title
            tag="h2"
            class="text-wrap"
          >
            {{ $t("slot.available") }}
          </v-card-title>
          <v-card-text>
            <AvailableSlotsPanel
              :slots="slots"
              @on-slot-selected="selectSlot"
            />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col
        v-if="showCustomerDataForm"
        id="customerDataForm"
      >
        <v-card>
          <v-card-title
            tag="h2"
            class="text-wrap"
          >
            {{ $t("reservationData") }}:
            {{
              $d(
                getDate(appointment.selectedDate),
                "dateYearMonthDayWeekdayLong"
              )
            }}, {{ appointment.selectedTime }}
          </v-card-title>
          <v-card-text>
            <CustomerDataForm
              :appointment="appointment"
              @on-customer-data-back="backToSlotSelection"
              @on-customer-data-continue="continueToConfirmation"
              @remove-jumper="removeJumperFromAppointment"
              @update-appointment-note="updateAppointmentNote"
            />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col
        v-if="showConfirmationForm"
        id="confirmationForm"
      >
        <v-card>
          <v-card-title
            tag="h2"
            class="text-wrap"
          >
            {{ $t("dataVerification") }}
          </v-card-title>
          <v-card-text>
            <CustomerConfirmationForm
              :appointment="appointment"
              @on-customer-confirmation-back="backToCustomerData"
            />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";
import { useSettingsStore } from "@/stores/settings";
import CustomerDataForm from "./CustomerDataForm.vue";
import CustomerConfirmationForm from "./CustomerConfirmationForm.vue";
import AvailableSlotsPanel from "./AvailableSlotsPanel.vue";
import InfoDialog from "./InfoDialog.vue";
import { DateTime } from "luxon";
import { roleUtil } from "../shared/roles";

const { t } = useI18n();
const auth = useAuth0();

const appointmentsStore = useAppointmentsStore();
const settingsStore = useSettingsStore();

const valid = ref(true);

// Always build a fresh object: a shared template would carry customer/jumper
// data over from one booking attempt to the next after "reset".
const newAppointment = () => ({
  selectedDate: null,
  selectedTime: null,
  tandem: 1,
  picOrVid: 0,
  picAndVid: 0,
  handcam: 0,
  customer: {
    firstName: "",
    lastName: "",
    tel: "",
    email: "",
    zip: "",
    city: "",
    jumpers: [],
  },
});

const appointment = ref(newAppointment());

// Customers book up to 4 online; larger groups are asked to email
// (welcome.message). Staff can book up to 10.
const items = [1, 2, 3, 4];
const itemsAdmin = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const itemsZero = [0, 1, 2, 3, 4];
const itemsAdminZero = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const lazy = ref(false);
const slots = ref(null);
const loading = ref(false);
const showSlotSelection = ref(false);
const showCustomerDataForm = ref(false);
const showConfirmationForm = ref(false);

const form = ref(null);

const commonSettings = computed(() => {
  let settings = settingsStore.commonSettings;
  if (
    typeof settings !== "undefined" &&
    "dropzone" in settings &&
    "name" in settings.dropzone
  ) {
    return settings;
  }
  return {
    dropzone: {
      name: "",
      email: "",
      mobile: "",
    },
  };
});

const rules = computed(() => {
  const rulesList = [];

  const rule = (v) =>
    (!!v && v) <= appointment.value.tandem ||
    t("rules.moreVideoThanTandemBookings");

  const allVidsRule = () =>
    appointment.value.picOrVid +
      appointment.value.picAndVid +
      appointment.value.handcam <=
      appointment.value.tandem ||
    t("rules.moreVideoThanTandemBookings");

  rulesList.push(rule);
  rulesList.push(allVidsRule);

  return rulesList;
});

const isAdmin = computed(() => roleUtil.isAdmin(auth));

watch(appointment, () => {
  validate();
}, { deep: true });

async function searchForSlots() {
  loading.value = true;
  const { valid } = await form.value.validate();
  if (valid) {
    let query = {
      tandem: appointment.value.tandem,
      picOrVid: appointment.value.picOrVid,
      picAndVid: appointment.value.picAndVid,
      handcam: appointment.value.handcam,
    };
    slots.value = await appointmentsStore.searchSlots(query);
    slots.value = slots.value.sort(function (a, b) {
      return new Date(a.date) - new Date(b.date);
    });
    showSlotSelection.value = true;
    setTimeout(() => {
      document.querySelector("#availableSlotsPanel")?.scrollIntoView({ behavior: "smooth" });
    }, 1);
  }
  loading.value = false;
}

function selectSlot(date, time) {
  appointment.value.selectedDate = date;
  appointment.value.selectedTime = time;
  showSlotSelection.value = false;
  showCustomerDataForm.value = true;
  setTimeout(() => {
    document.querySelector("#customerDataForm")?.scrollIntoView({ behavior: "smooth" });
  }, 1);
}

function resetForm() {
  slots.value = null;
  appointment.value = newAppointment();
  showSlotSelection.value = false;
  showCustomerDataForm.value = false;
  showConfirmationForm.value = false;
}

function validate() {
  form.value?.validate();
}

function backToSlotSelection(customer) {
  updateCustomer(customer);
  showCustomerDataForm.value = false;
  showSlotSelection.value = true;
  setTimeout(() => {
    document.querySelector("#availableSlotsPanel")?.scrollIntoView({ behavior: "smooth" });
  }, 1);
}

function continueToConfirmation(customer) {
  updateCustomer(customer);
  showCustomerDataForm.value = false;
  showConfirmationForm.value = true;
  setTimeout(() => {
    document.querySelector("#confirmationForm")?.scrollIntoView({ behavior: "smooth" });
  }, 1);
}

function backToCustomerData() {
  showCustomerDataForm.value = true;
  showConfirmationForm.value = false;
  setTimeout(() => {
    document.querySelector("#customerDataForm")?.scrollIntoView({ behavior: "smooth" });
  }, 1);
}

function updateCustomer(customer) {
  appointment.value.customer = customer;
}

// "0170 456789" -> "0170456789"; keeps a leading + for international numbers
function telHref(number) {
  return String(number ?? "").replace(/[^\d+]/g, "");
}

function getDate(date) {
  return DateTime.fromISO(date).toJSDate();
}

function removeJumperFromAppointment(num) {
  appointment.value.customer.jumpers.splice(num - 1, 1);
  appointment.value.tandem--;
}

function updateAppointmentNote(note) {
  appointment.value.note = note;
}
</script>
