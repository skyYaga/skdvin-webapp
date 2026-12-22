<template>
  <v-container fluid>
    <div v-if="loading">
      <v-row>
        <v-alert type="info">
          <v-progress-circular indeterminate />
          {{ message }}
        </v-alert>
      </v-row>
    </div>
    <div v-if="!loading && authorized">
      <h1>{{ $t("jumpday.jumpdays") }}</h1>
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
            @handle-date-selection="loadJumpday"
            @handle-month-change="loadJumpdays"
          />
        </v-col>
        <v-col
          :cols="12"
          :lg="8"
          :md="8"
          :sm="12"
        >
          <EditJumpdayPanel
            :jumpday="jumpday"
            @handle-jumpday-changed="loadJumpday"
            @handle-dirty-jumpday="jumpday = $event"
          />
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
      <v-row>
        <v-col :cols="12">
          <v-form>
            <JumpdayTable
              :jumpday="jumpday"
              @update-jumpday="jumpday = $event"
            />
          </v-form>
        </v-col>
      </v-row>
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
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import CalendarPicker from "../components/CalendarPicker.vue";
import JumpdayTable from "../components/JumpdayTable.vue";
import EditJumpdayPanel from "../components/EditJumpdayPanel.vue";
import AvailableTandemmasterPanel from "../components/AvailableTandemmasterPanel.vue";
import AvailableVideoflyerPanel from "../components/AvailableVideoflyerPanel.vue";
import { useJumpdayStore } from "@/stores/jumpday";
import { DateTime } from "luxon";

const { t } = useI18n();
const auth = useAuth0();
const jumpdayStore = useJumpdayStore();

function nowFormatted() {
  return DateTime.now().toISODate();
}

const loading = ref(true);
const authorized = ref(false);
const date = ref(nowFormatted());
const message = ref("");
const jumpday = ref({
  date: nowFormatted(),
  jumping: false,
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

function loadJumpday(newDate) {
  if (authorized.value) {
    date.value = newDate;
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

onMounted(async () => {
  await loadJumpdays(DateTime.now().toFormat("yyyy-MM"));
  loadJumpday(date.value);
});
</script>
