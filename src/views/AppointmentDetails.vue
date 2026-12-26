<template>
  <v-container fluid>
    <div v-if="loading">
      <v-row>
        <v-progress-circular indeterminate />
      </v-row>
    </div>
    <div v-if="!loading">
      <v-row>
        <h1>{{ $t("appointment.details") }}</h1>
      </v-row>
      <v-row>
        <v-col
          cols="12"
          :lg="6"
          :sm="12"
        >
          <v-card>
            <CustomerDataForm
              ref="customerDataForm"
              class="pa-5"
              :button-visible="false"
              :appointment="localAppointment"
              @remove-jumper="removeJumperFromAppointment"
              @update-appointment-note="updateAppointmentNote"
            />
          </v-card>
        </v-col><v-col :lg="6">
          <AvailableSlotsPanel
            v-if="availableSlots.length > 0 && !slotSelected"
            id="availableSlotsPanel"
            class="pb-5"
            :slots="availableSlots"
            @on-slot-selected="selectSlot"
          />
          <v-card>
            <EditAppointmentAdminPanel
              v-if="availableSlots.length === 0 && !slotSelected"
              ref="editAppointmentPanel"
              class="pa-5"
              :appointment="localAppointment"
              :slots="slots"
              @update-appointment="localAppointment = $event"
            />
            <div
              v-if="slotSelected"
              id="selectedSlotDiv"
              class="pa-5"
            >
              {{
                $t("appointment.newselected", {
                  date: getDate(),
                  time: getTime(),
                })
              }}
              <ul>
                <li>
                  {{ $t("tandem.tandems") }}: {{ localAppointment.tandem }}
                </li>
                <li>
                  {{ $t("picOrVid.picOrVid") }}: {{ localAppointment.picOrVid }}
                </li>
                <li>
                  {{ $t("picAndVid.picAndVid") }}:
                  {{ localAppointment.picAndVid }}
                </li>
                <li>
                  {{ $t("handcam.handcam") }}: {{ localAppointment.handcam }}
                </li>
              </ul>
            </div>
            <v-btn
              v-if="availableSlots.length === 0"
              class="ml-4 mb-4"
              :loading="updating"
              :disabled="updating"
              color="primary"
              @click="updateAppointment"
            >
              {{ $t("update") }}
            </v-btn>
            <v-btn
              v-if="availableSlots.length === 0 && !slotSelected"
              class="ml-4 mb-4"
              :loading="updating"
              :disabled="updating"
              @click="searchForSlots"
            >
              {{ $t("slot.searchnew") }}
            </v-btn><v-btn
              v-if="availableSlots.length === 0 && !slotSelected"
              class="ml-4 mb-4"
              :loading="updating"
              :disabled="updating"
              @click.stop="showDeletionDialog = true"
            >
              {{ $t("appointment.delete.message") }}
            </v-btn><v-btn
              v-if="availableSlots.length > 0 && !slotSelected"
              class="ma-4"
              :loading="updating"
              :disabled="updating"
              @click="reset"
            >
              {{ $t("reset") }}
            </v-btn>
          </v-card>
        </v-col>
      </v-row>
      <v-row>
        <v-btn
          class="ma-3"
          @click="backToOverview"
        >
          {{
            $t("appointment.overview.back")
          }}
        </v-btn>
      </v-row>
    </div>
    <v-snackbar
      v-model="showHint"
      :color="hintColor"
      :timeout="5000"
    >
      {{ hintText }}
      <v-btn
        variant="text"
        @click="showHint = false"
      >
        {{ $t("ok") }}
      </v-btn>
    </v-snackbar>
    <div class="text-center">
      <v-dialog
        v-model="showDeletionDialog"
        width="500"
      >
        <v-card>
          <v-card-title class="text-h5">
            {{ $t("appointment.delete.question") }}
          </v-card-title>

          <v-divider />

          <v-card-actions>
            <v-spacer />
            <v-btn
              color="primary"
              variant="text"
              @click="deleteAppointment"
            >
              {{ $t("delete") }}
            </v-btn>
            <v-btn
              color="primary"
              variant="text"
              @click="showDeletionDialog = false"
            >
              {{ $t("cancel") }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import CustomerDataForm from "../components/CustomerDataForm.vue";
import EditAppointmentAdminPanel from "../components/EditAppointmentAdminPanel.vue";
import AvailableSlotsPanel from "../components/AvailableSlotsPanel.vue";
import { useAppointmentsStore } from "@/stores/appointments";
import { useJumpdayStore } from "@/stores/jumpday";
import { DateTime } from "luxon";

const props = defineProps({
  id: {
    type: Number,
    default: 0,
  },
});

const router = useRouter();
const { t, d } = useI18n();
const auth = useAuth0();

const appointmentsStore = useAppointmentsStore();
const jumpdayStore = useJumpdayStore();

const loading = ref(true);
const slots = ref(null);
const localAppointment = ref({});
const showHint = ref(false);
const hintColor = ref("");
const hintText = ref("");
const updating = ref(false);
const availableSlots = ref([]);
const slotSelected = ref(false);
const showDeletionDialog = ref(false);
const message = ref("");
const authorized = ref(false);

const customerDataForm = ref(null);
const editAppointmentPanel = ref(null);

async function loadPage() {
  await loadAppointment();
  await loadSlots(localAppointment.value.date);
}

async function loadAppointment() {
  let token = await auth.getAccessTokenSilently();
  localAppointment.value = await appointmentsStore.getAppointment(
    props.id,
    token
  );
  loading.value = false;
}

async function loadSlots(date) {
  await loadJumpdays(date);

  slots.value = {
    ...jumpdayStore.getJumpdayByDate(
      DateTime.fromISO(date).toISODate()
    ).slots.filter(
      (slot) => slot.time === DateTime.fromISO(date).toFormat("HH:mm")
    )[0],
  };
}

async function loadJumpdays(date) {
  message.value = t("jumpday.loading");
  let unauthorizedMessage = await jumpdayStore.getJumpdays(
    DateTime.fromISO(date).toFormat("yyyy-MM"),
    await auth.getAccessTokenSilently()
  );
  if (unauthorizedMessage !== "") {
    message.value = t("accessdenied");
    authorized.value = false;
  } else {
    message.value = "";
    authorized.value = true;
  }
  loading.value = false;
}

async function updateAppointment() {
  if (!slotSelected.value && !(await editAppointmentPanel.value.validate())) {
    return false;
  }
  if (await customerDataForm.value.validate()) {
    updating.value = true;
    let result;
    if (customerDataForm.value.adminBooking) {
      result = await appointmentsStore.updateAdminAppointment(
        localAppointment.value,
        await auth.getAccessTokenSilently()
      );
    } else {
      result = await appointmentsStore.updateAppointment(
        localAppointment.value,
        await auth.getAccessTokenSilently()
      );
    }
    updating.value = false;
    if (result.success) {
      hintText.value = t("appointment.update.successful");
      hintColor.value = "success";
    } else {
      hintText.value = t("appointment.update.error");
      hintColor.value = "error";
    }
    showHint.value = true;
    await reset();
  }
}

async function deleteAppointment() {
  updating.value = true;
  showDeletionDialog.value = false;
  let result = await appointmentsStore.deleteAppointment(
    localAppointment.value.appointmentId,
    await auth.getAccessTokenSilently()
  );
  if (result.success) {
    backToOverview();
  } else {
    updating.value = false;
    hintText.value = t("appointment.delete.error");
    hintColor.value = "error";
    showHint.value = true;
  }
}

async function searchForSlots() {
  if (
    (await customerDataForm.value.validate()) &&
    (await editAppointmentPanel.value.validate())
  ) {
    let query = {
      tandem: localAppointment.value.tandem,
      picOrVid: localAppointment.value.picOrVid,
      picAndVid: localAppointment.value.picAndVid,
      handcam: localAppointment.value.handcam,
    };
    availableSlots.value = await appointmentsStore.searchSlots(query);
    availableSlots.value = availableSlots.value.sort(function (a, b) {
      return new Date(a.date) - new Date(b.date);
    });
    setTimeout(() => {
      document.querySelector("#availableSlotsPanel")?.scrollIntoView({ behavior: "smooth" });
    }, 1);
  }
}

function selectSlot(date, time) {
  localAppointment.value.date = DateTime.fromISO(date + "T" + time).toUTC();
  loadSlots(localAppointment.value.date);
  slotSelected.value = true;
  availableSlots.value = [];
  setTimeout(() => {
    document.querySelector("#selectedSlotDiv")?.scrollIntoView({ behavior: "smooth" });
  }, 1);
}

function getDate() {
  return d(
    DateTime.fromISO(localAppointment.value.date).toJSDate(),
    "dateYearMonthDayShort"
  );
}

function getTime() {
  return DateTime.fromISO(localAppointment.value.date).toFormat("HH:mm");
}

async function reset() {
  await loadPage();
  slotSelected.value = false;
  availableSlots.value = [];
}

function backToOverview() {
  router.push({
    name: "appointments",
    query: {
      date: DateTime.fromISO(localAppointment.value.date).toISODate(),
    },
  });
}

function removeJumperFromAppointment(num) {
  localAppointment.value.customer.jumpers.splice(num - 1, 1);
  localAppointment.value.tandem--;
}

function updateAppointmentNote(note) {
  localAppointment.value.note = note;
}

onMounted(async () => {
  await loadPage();
});
</script>
