<template>
  <v-container fluid>
    <LoadingState
      v-if="loading"
      :message="message"
      skeleton="heading, card, card"
    />
    <div v-if="!loading && authorized">
      <PageHeader
        :title="$t('jumpday.jumpdays')"
        :subtitle="readonly ? $t('jumpday.readonlyHint') : ''"
      />
      <v-row>
        <v-col :cols="12" :lg="4" :md="4" :sm="12">
          <CalendarPicker
            d-flex
            flex-wrap
            @handle-date-selection="loadJumpday"
            @handle-month-change="loadJumpdays"
          />
        </v-col>
        <v-col :cols="12" :lg="8" :md="8" :sm="12">
          <v-card v-if="readonly" class="jumpday-summary">
            <v-card-title tag="h2" class="text-title-large">
              {{ formattedDate }}
            </v-card-title>
            <v-card-text>
              <v-chip
                :color="jumpday.jumping ? 'success' : undefined"
                :prepend-icon="
                  jumpday.jumping ? 'mdi-parachute' : 'mdi-close-circle-outline'
                "
                variant="tonal"
              >
                {{
                  jumpday.jumping ? $t("operating") : $t("jumpday.noOperation")
                }}
              </v-chip>
            </v-card-text>
          </v-card>
          <EditJumpdayPanel
            v-else
            :jumpday="jumpday"
            @handle-jumpday-changed="loadJumpday"
            @handle-dirty-jumpday="jumpday = $event"
          />
        </v-col>
      </v-row>
      <v-row v-if="jumpday.jumping">
        <v-col :cols="12" :md="6" :lg="6">
          <AvailableTandemmasterPanel
            :tandemmasters="jumpday.tandemmaster"
          /> </v-col
        ><v-col :cols="12" :md="6" :lg="6">
          <AvailableVideoflyerPanel
            :videoflyers="jumpday.videoflyer"
            :show-pic-and-vid="!readonly"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col :cols="12">
          <v-form>
            <JumpdayTable
              :jumpday="jumpday"
              :readonly="readonly"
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
import PageHeader from "@/components/PageHeader.vue";
import LoadingState from "@/components/LoadingState.vue";
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import CalendarPicker from "../components/CalendarPicker.vue";
import JumpdayTable from "../components/JumpdayTable.vue";
import EditJumpdayPanel from "../components/EditJumpdayPanel.vue";
import AvailableTandemmasterPanel from "../components/AvailableTandemmasterPanel.vue";
import AvailableVideoflyerPanel from "../components/AvailableVideoflyerPanel.vue";
import { useJumpdayStore } from "@/stores/jumpday";
import { roleUtil } from "../shared/roles";
import { DateTime } from "luxon";

const { t, locale } = useI18n();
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

// Tandem masters and video flyers only see the overview: slot counts and
// crew, no appointments (customer data) and no editing.
const readonly = computed(
  () =>
    !roleUtil.isAdminOrModerator(auth) &&
    (roleUtil.isTandemmaster(auth) || roleUtil.isVideoflyer(auth)),
);

const formattedDate = computed(() =>
  DateTime.fromISO(date.value)
    .setLocale(locale.value)
    .toLocaleString(DateTime.DATE_HUGE),
);

async function loadJumpdays(yearMonth) {
  message.value = t("jumpday.loading");
  const token = await auth.getAccessTokenSilently();
  let unauthorizedMessage = readonly.value
    ? await jumpdayStore.getJumpdayOverview(yearMonth, token)
    : await jumpdayStore.getJumpdays(yearMonth, token);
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
