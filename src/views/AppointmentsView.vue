<template>
  <v-container fluid>
    <div v-if="loading">
      <v-row>
        <v-alert type="info">
          <v-progress-circular indeterminate></v-progress-circular>
          {{ message }}
        </v-alert>
      </v-row>
    </div>
    <div v-if="!loading && authorized">
      <v-row
        ><h1>{{ $t("appointment.appointments") }}</h1></v-row
      >
      <v-row
        ><v-col :cols="12" :lg="4" :md="4" :sm="12">
          <CalendarPicker
            d-flex
            flex-wrap
            :date="date"
            @handle-date-selection="dateSelected"
            @handle-month-change="loadJumpdays"
          />
        </v-col>
        <v-col v-if="jumpday.jumping" :cols="12" :lg="8" :md="8" :sm="12">
          <JumpdayAppointmentStatsPanel :jumpday="jumpday" />
        </v-col>
      </v-row>
      <v-row v-if="jumpday.jumping"
        ><v-col :cols="12" :md="6" :lg="6"
          ><AvailableTandemmasterPanel
            :tandemmasters="jumpday.tandemmaster" /></v-col
        ><v-col :cols="12" :md="6" :lg="6"
          ><AvailableVideoflyerPanel :videoflyers="jumpday.videoflyer" /></v-col
      ></v-row>
      <v-row v-for="time in getBookedTimes" :key="time" class="pt-4">
        <v-col cols="12"
          ><div class="text-h5 mb-2"> {{ time }} </div>
          <v-divider></v-divider
        ></v-col>
        <v-col
          v-for="appointment in getAppointmentsByTime(time)"
          :key="appointment.appointmentId"
          :lg="3"
          :md="4"
          :sm="6"
          ><AppointmentOverview :appointment="appointment" /></v-col
      ></v-row>
    </div>
    <div v-if="!loading && !authorized">
      <v-row>
        <v-alert type="error">{{ message }}</v-alert>
      </v-row>
    </div>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import AppointmentOverview from "../components/AppointmentOverview.vue";
import AvailableTandemmasterPanel from "../components/AvailableTandemmasterPanel.vue";
import AvailableVideoflyerPanel from "../components/AvailableVideoflyerPanel.vue";
import JumpdayAppointmentStatsPanel from "../components/appointments/JumpdayAppointmentStatsPanel.vue";
import CalendarPicker from "../components/CalendarPicker.vue";
import { useJumpdayStore } from "@/stores/jumpday";
import { useAppointmentsStore } from "@/stores/appointments";
import { DateTime } from "luxon";

const router = useRouter();
const route = useRoute();
const { t, d } = useI18n();
const auth = useAuth0();

const jumpdayStore = useJumpdayStore();
const appointmentsStore = useAppointmentsStore();

const menu = ref(false);
const loading = ref(true);
const authorized = ref(false);
const message = ref("");
const jumpday = ref({
  date: null,
  jumping: false,
});

const getBookedTimes = computed(() => {
  let times = appointmentsStore.appointments.map(
    (appointment) =>
      appointment !== null &&
      DateTime.fromISO(appointment?.date).toFormat("HH:mm")
  );
  let uniqueTimes = [...new Set(times)];
  return uniqueTimes;
});

const date = computed({
  get: () => {
    if (typeof route.query.date === "undefined") {
      return new Date().toISOString().substr(0, 10);
    }
    return route.query.date;
  },
  set: (newDate) => {
    router
      .push({
        name: "appointments",
        query: { date: newDate },
      })
      .catch((err) => {
        // Ignore the vuex err regarding navigating to the page they are already on.
        if (
          err.name !== "NavigationDuplicated" &&
          !err.message.includes(
            "Avoided redundant navigation to current location"
          )
        ) {
          // eslint-disable-next-line
          console.error(err);
        }
      });
  },
});

const getDate = computed(() => {
  if (date.value === "") {
    return "";
  }
  return d(
    DateTime.fromISO(date.value).toJSDate(),
    "dateYearMonthDayShort"
  );
});

async function loadJumpdays(yearMonth) {
  message.value = t("jumpday.loading");
  let unauthorizedMessage = await jumpdayStore.getJumpdays(
    yearMonth,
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

async function loadAppointments() {
  if (authorized.value) {
    let token = await auth.getAccessTokenSilently();
    await appointmentsStore.getAppointments(date.value, token);
  }
}

function loadJumpday() {
  if (authorized.value) {
    let loadedJumpday = { ...jumpdayStore.getJumpdayByDate(date.value) };

    if (
      Object.entries(loadedJumpday).length === 0 &&
      loadedJumpday.constructor === Object
    ) {
      jumpday.value = {
        jumping: false,
        date: date.value,
      };
    } else {
      jumpday.value = JSON.parse(JSON.stringify(loadedJumpday));
    }
  }
}

function nowFormatted() {
  return DateTime.now().toISODate();
}

function dateSelected(newDate) {
  date.value = newDate;
  loadAppointments();
  loadJumpday();
}

function getAppointmentsByTime(time) {
  return appointmentsStore.appointments.filter(
    (appointment) =>
      DateTime.fromISO(appointment?.date).toFormat("HH:mm") === time
  );
}

onMounted(async () => {
  await loadJumpdays(DateTime.fromISO(date.value).toFormat("yyyy-MM"));
  loadJumpday();
  await loadAppointments();
});
</script>
