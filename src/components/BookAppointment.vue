<template>
  <v-row justify="center">
    <v-col
      cols="12"
      md="10"
      lg="8"
      xl="7"
    >
      <v-stepper
        ref="stepperRef"
        v-model="step"
        :mobile="smAndDown"
        class="booking-stepper"
      >
        <v-stepper-header>
          <template
            v-for="(item, i) in steps"
            :key="item.key"
          >
            <v-divider v-if="i > 0" />
            <v-stepper-item
              :value="i + 1"
              :title="item.title"
              :aria-label="smAndDown ? `${i + 1}. ${item.title}` : undefined"
              :complete="i + 1 < furthest && i + 1 !== step"
              :editable="canJumpTo(i + 1)"
              :aria-current="step === i + 1 ? 'step' : undefined"
            />
          </template>
        </v-stepper-header>

        <v-stepper-window>
          <!-- 1: what to book -->
          <v-stepper-window-item :value="1">
            <section
              id="bookingSelection"
              aria-labelledby="booking-step-1"
            >
              <h2
                id="booking-step-1"
                ref="heading1"
                tabindex="-1"
                class="text-h6 mb-4"
              >
                {{ $t("tandem.book") }}
              </h2>
              <v-row>
                <v-col
                  cols="12"
                  md="7"
                >
                  <v-form
                    ref="form"
                    v-model="valid"
                    @submit.prevent="searchForSlots"
                  >
                    <v-select
                      v-model="appointment.tandem"
                      :items="isAdmin ? itemsAdmin : items"
                      :rules="[(v) => !!v || $t('rules.atLeast1Tandem')]"
                      :label="$t('tandem.count')"
                      :hint="isAdmin ? '' : $t('booking.groupHint')"
                      persistent-hint
                      class="mb-2"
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
                      :hint="$t('picOrVid.hint')"
                      persistent-hint
                      class="mb-2"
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
                      :hint="$t('picAndVid.hint')"
                      persistent-hint
                      class="mb-2"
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
                      :hint="$t('handcam.hint')"
                      persistent-hint
                      class="mb-2"
                      required
                    >
                      <template #append>
                        <InfoDialog
                          :heading="$t('handcam.handcam')"
                          :text="$t('handcam.info')"
                        />
                      </template>
                    </v-select>
                    <p
                      v-if="slots !== null"
                      class="text-body-2 text-medium-emphasis mt-2"
                    >
                      {{ $t("booking.selectionChanged") }}
                    </p>
                    <div class="d-flex flex-wrap align-center ga-2 mt-4">
                      <v-btn
                        type="submit"
                        color="primary"
                        size="large"
                        :loading="loading"
                        :disabled="loading"
                        append-icon="mdi-magnify"
                      >
                        {{ $t("booking.searchSlots") }}
                      </v-btn>
                      <v-btn
                        v-if="slots !== null"
                        variant="text"
                        :disabled="loading"
                        @click="resetForm"
                      >
                        {{ $t("booking.startOver") }}
                      </v-btn>
                    </div>
                  </v-form>
                </v-col>
                <v-col
                  cols="12"
                  md="5"
                >
                  <BookingRequirements />
                </v-col>
              </v-row>
            </section>
          </v-stepper-window-item>

          <!-- 2: date and time -->
          <v-stepper-window-item :value="2">
            <section
              id="availableSlotsPanel"
              aria-labelledby="booking-step-2"
            >
              <h2
                id="booking-step-2"
                ref="heading2"
                tabindex="-1"
                class="text-h6 mb-2"
              >
                {{ $t("slot.available") }}
              </h2>
              <AvailableSlotsPanel
                v-if="slots !== null"
                :slots="slots"
                :selected-date="appointment.selectedDate"
                :selected-time="appointment.selectedTime"
                @on-slot-selected="selectSlot"
              />
              <div class="d-flex mt-4">
                <v-btn
                  variant="text"
                  prepend-icon="mdi-chevron-left"
                  @click="goTo(1)"
                >
                  {{ $t("back") }}
                </v-btn>
              </div>
            </section>
          </v-stepper-window-item>

          <!-- 3: customer and jumper details -->
          <v-stepper-window-item :value="3">
            <section
              id="customerDataForm"
              aria-labelledby="booking-step-3"
            >
              <h2
                id="booking-step-3"
                ref="heading3"
                tabindex="-1"
                class="text-h6"
              >
                {{ $t("reservationData") }}
              </h2>
              <p
                v-if="appointment.selectedDate"
                class="text-body-1 text-medium-emphasis"
              >
                {{
                  $t("booking.selected", {
                    date: $d(getDate(appointment.selectedDate), "dateYearMonthDayWeekdayLong"),
                    time: appointment.selectedTime,
                  })
                }}
              </p>
              <CustomerDataForm
                v-if="step >= 3 || visited.details"
                :appointment="appointment"
                @on-customer-data-back="backToSlotSelection"
                @on-customer-data-continue="continueToConfirmation"
                @remove-jumper="removeJumperFromAppointment"
                @update-appointment-note="updateAppointmentNote"
              />
            </section>
          </v-stepper-window-item>

          <!-- 4: review and book -->
          <v-stepper-window-item :value="4">
            <section
              id="confirmationForm"
              aria-labelledby="booking-step-4"
            >
              <h2
                id="booking-step-4"
                ref="heading4"
                tabindex="-1"
                class="text-h6 mb-4"
              >
                {{ $t("dataVerification") }}
              </h2>
              <CustomerConfirmationForm
                v-if="step === 4"
                :appointment="appointment"
                @on-customer-confirmation-back="backToCustomerData"
                @on-edit-step="editStep"
              />
            </section>
          </v-stepper-window-item>
        </v-stepper-window>
      </v-stepper>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";
import { useSettingsStore } from "@/stores/settings";
import CustomerDataForm from "./CustomerDataForm.vue";
import CustomerConfirmationForm from "./CustomerConfirmationForm.vue";
import AvailableSlotsPanel from "./AvailableSlotsPanel.vue";
import BookingRequirements from "./BookingRequirements.vue";
import InfoDialog from "./InfoDialog.vue";
import { DateTime } from "luxon";
import { roleUtil } from "../shared/roles";

const { t } = useI18n();
const { smAndDown } = useDisplay();
const auth = useAuth0();

const appointmentsStore = useAppointmentsStore();
const settingsStore = useSettingsStore();

const STEP = { selection: 1, date: 2, details: 3, review: 4 };

const steps = computed(() => [
  { key: "selection", title: t("booking.steps.selection") },
  { key: "date", title: t("booking.steps.date") },
  { key: "details", title: t("booking.steps.details") },
  { key: "review", title: t("booking.steps.review") },
]);

const step = ref(STEP.selection);
// furthest step reached with the current search; earlier steps and the
// details step can be reopened from the header. The review step is only
// reached via "continue", so the details form is always validated first.
const furthest = ref(STEP.selection);
// the details form keeps its state once shown, even when going back
const visited = ref({ details: false });
const valid = ref(true);

// Always build a fresh object: a shared template would carry customer/jumper
// data over from one booking attempt to the next after "start over".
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
const slots = ref(null);
const loading = ref(false);

const form = ref(null);
const stepperRef = ref(null);
const heading1 = ref(null);
const heading2 = ref(null);
const heading3 = ref(null);
const heading4 = ref(null);
const headings = { 1: heading1, 2: heading2, 3: heading3, 4: heading4 };

const commonSettings = computed(() => settingsStore.commonSettings ?? {});

const rules = computed(() => {
  const rule = (v) =>
    (!!v && v) <= appointment.value.tandem ||
    t("rules.moreVideoThanTandemBookings");

  const allVidsRule = () =>
    appointment.value.picOrVid +
      appointment.value.picAndVid +
      appointment.value.handcam <=
      appointment.value.tandem ||
    t("rules.moreVideoThanTandemBookings");

  return [rule, allVidsRule];
});

const isAdmin = computed(() => roleUtil.isAdmin(auth));

// re-validate the video counts when the tandem count changes
watch(
  () => [
    appointment.value.tandem,
    appointment.value.picOrVid,
    appointment.value.picAndVid,
    appointment.value.handcam,
  ],
  () => form.value?.validate()
);

function canJumpTo(n) {
  return n !== step.value && (n < step.value || n <= Math.min(furthest.value, STEP.details));
}

// Move focus to the new step's heading: screen readers announce it and
// keyboard users continue from there.
async function goTo(n) {
  step.value = n;
  furthest.value = Math.max(furthest.value, n);
  if (n === STEP.details) visited.value.details = true;
  await nextTick();
  // the window transition renders the new item a tick later
  setTimeout(() => focusHeading(headings[n]?.value), 0);
}

// Plain focus() would let the browser scroll the overflow-hidden v-window
// sideways while the step slides in, cutting off its left edge. So focus
// without scrolling and scroll only the page, vertically, below the app bar.
function focusHeading(el) {
  if (!el) return;
  el.focus({ preventScroll: true });
  const appBar = document.querySelector(".v-app-bar")?.offsetHeight ?? 0;
  const top = el.getBoundingClientRect().top - appBar - 16;
  if (top < 0 || top > window.innerHeight / 2) {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: window.scrollY + top, behavior: reduceMotion ? "auto" : "smooth" });
  }
}

async function searchForSlots() {
  loading.value = true;
  try {
    const { valid } = await form.value.validate();
    if (!valid) return;
    const query = {
      tandem: appointment.value.tandem,
      picOrVid: appointment.value.picOrVid,
      picAndVid: appointment.value.picAndVid,
      handcam: appointment.value.handcam,
    };
    const found = await appointmentsStore.searchSlots(query);
    slots.value = [...(found ?? [])].sort((a, b) => new Date(a.date) - new Date(b.date));
    // a new search invalidates the previously chosen slot
    appointment.value.selectedDate = null;
    appointment.value.selectedTime = null;
    furthest.value = STEP.date;
    goTo(STEP.date);
  } finally {
    loading.value = false;
  }
}

function selectSlot(date, time) {
  appointment.value.selectedDate = date;
  appointment.value.selectedTime = time;
  goTo(STEP.details);
}

function resetForm() {
  slots.value = null;
  appointment.value = newAppointment();
  visited.value.details = false;
  furthest.value = STEP.selection;
  goTo(STEP.selection);
}

function backToSlotSelection(customer) {
  updateCustomer(customer);
  goTo(STEP.date);
}

function continueToConfirmation(customer) {
  updateCustomer(customer);
  goTo(STEP.review);
}

function backToCustomerData() {
  goTo(STEP.details);
}

function editStep(name) {
  goTo(STEP[name]);
}

function updateCustomer(customer) {
  appointment.value.customer = customer;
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

defineExpose({ step, furthest, goTo, canJumpTo });
</script>

<style scoped>
/* stepper titles wrap instead of being cut off */
.booking-stepper :deep(.v-stepper-item__title) {
  white-space: normal;
}

h2:focus {
  outline: none;
}
</style>
