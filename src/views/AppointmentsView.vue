<template>
  <v-container fluid>
    <LoadingState
      v-if="loading"
      :message="message"
      skeleton="heading, card, card"
    />
    <div v-if="!loading && authorized">
      <PageHeader :title="$t('appointment.appointments')">
        <template #actions>
          <v-btn-toggle
            v-model="viewMode"
            :aria-label="$t('appointmentsView.label')"
            role="group"
            density="compact"
            variant="outlined"
            color="primary"
            divided
            mandatory
          >
            <v-btn
              value="cards"
              prepend-icon="mdi-view-grid-outline"
              :aria-pressed="viewMode === 'cards' ? 'true' : 'false'"
            >
              {{ $t("appointmentsView.cards") }}
            </v-btn>
            <v-btn
              value="list"
              prepend-icon="mdi-view-list-outline"
              :aria-pressed="viewMode === 'list' ? 'true' : 'false'"
            >
              {{ $t("appointmentsView.list") }}
            </v-btn>
          </v-btn-toggle>
        </template>
      </PageHeader>
      <v-row>
        <v-col
          :cols="12"
          :lg="4"
          :md="4"
          :sm="12"
        >
          <CalendarPicker
            d-flex
            flex-wrap
            :date="date"
            @handle-date-selection="dateSelected"
            @handle-month-change="loadJumpdays"
          />
        </v-col>
        <v-col
          v-if="jumpday.jumping"
          :cols="12"
          :lg="8"
          :md="8"
          :sm="12"
        >
          <JumpdayAppointmentStatsPanel :jumpday="jumpday" />
        </v-col>
      </v-row>
      <v-row v-if="jumpday.jumping">
        <v-col
          :cols="12"
          :md="6"
          :lg="6"
        >
          <AvailableTandemmasterPanel
            :tandemmasters="jumpday.tandemmaster"
          />
        </v-col><v-col
          :cols="12"
          :md="6"
          :lg="6"
        >
          <AvailableVideoflyerPanel :videoflyers="jumpday.videoflyer" />
        </v-col>
      </v-row>
      <v-alert
        v-if="!jumpday.jumping && getBookedTimes.length === 0"
        type="info"
        class="mt-4"
      >
        {{ $t("noJumpday") }}
      </v-alert>
      <v-alert
        v-else-if="getBookedTimes.length === 0"
        type="info"
        class="mt-4"
      >
        {{ $t("appointmentsEmpty") }}
      </v-alert>
      <v-card
        v-if="viewMode === 'list' && getBookedTimes.length > 0"
        class="mt-4"
      >
        <AppointmentTable
          :appointments="appointmentsStore.appointments"
          :pic-and-vid-enabled="!!settingsStore.commonSettings?.picAndVidEnabled"
        />
      </v-card>
      <section
        v-for="time in viewMode === 'cards' ? getBookedTimes : []"
        :key="time"
        class="pt-4"
        :aria-labelledby="`time-${time}`"
      >
        <h2
          :id="`time-${time}`"
          class="appointment-time text-h5 mb-2"
        >
          {{ time }}
          <span class="text-body-1 text-medium-emphasis">
            · {{ tandemsAt(time) }}× {{ $t("tandem.tandem") }}
          </span>
        </h2>
        <v-divider class="mb-3" />
        <v-row>
          <v-col
            v-for="appointment in getAppointmentsByTime(time)"
            :key="appointment.appointmentId"
            cols="12"
            sm="6"
            md="4"
            lg="3"
          >
            <AppointmentOverview :appointment="appointment" />
          </v-col>
        </v-row>
      </section>
    </div>
    <div v-if="!loading && !authorized">
      <v-row>
        <v-alert type="error">
          {{ message }}
        </v-alert>
      </v-row>
    </div>
  </v-container>
</template>

<script setup>
import PageHeader from "@/components/PageHeader.vue";
import LoadingState from "@/components/LoadingState.vue";
import { ref, computed, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import AppointmentOverview from "../components/AppointmentOverview.vue";
import AppointmentTable from "../components/appointments/AppointmentTable.vue";
import { useSettingsStore } from "@/stores/settings";
import AvailableTandemmasterPanel from "../components/AvailableTandemmasterPanel.vue";
import AvailableVideoflyerPanel from "../components/AvailableVideoflyerPanel.vue";
import JumpdayAppointmentStatsPanel from "../components/appointments/JumpdayAppointmentStatsPanel.vue";
import CalendarPicker from "../components/CalendarPicker.vue";
import { useJumpdayStore } from "@/stores/jumpday";
import { useAppointmentsStore } from "@/stores/appointments";
import { DateTime } from "luxon";

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const auth = useAuth0();

const jumpdayStore = useJumpdayStore();
const appointmentsStore = useAppointmentsStore();
const settingsStore = useSettingsStore();

// cards (default) or the compact list for busy days; remembered per browser
const VIEW_KEY = "skdvin-appointments-view";
const viewMode = ref(readViewMode());
function readViewMode() {
  try {
    return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "cards";
  } catch {
    return "cards";
  }
}
watch(viewMode, (mode) => {
  try {
    localStorage.setItem(VIEW_KEY, mode);
  } catch {
    // not remembered
  }
});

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
          console.error(err);
        }
      });
  },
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

function dateSelected(newDate) {
  date.value = newDate;
  loadAppointments();
  loadJumpday();
}

function tandemsAt(time) {
  return getAppointmentsByTime(time).reduce((sum, a) => sum + (a.tandem ?? 0), 0);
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
