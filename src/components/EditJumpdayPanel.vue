<template>
  <v-card>
    <v-container>
      <v-card-text>
        <v-form ref="form" v-model="valid">
          <v-row>
            <v-switch
              :label="$t('operating')"
              :model-value="jumpday.jumping"
              :disabled="hasBookedAppointments"
              color="primary"
              @update:model-value="toggleJumping"
            />
          </v-row>
          <div>
            <v-row v-if="!jumpday.slots && jumpday.jumping">
              <v-col cols="12" sm="6" md="4">
                <fieldset class="time-range">
                  <legend class="text-title-small mb-1">
                    {{ $t("from") }}
                  </legend>
                  <div class="d-flex ga-2">
                    <v-select
                      v-model="settings.startHour"
                      :items="hours"
                      :label="$t('timeUnit.hour')"
                    />
                    <v-select
                      v-model="settings.startMinute"
                      :items="minutes"
                      :label="$t('timeUnit.minute')"
                    />
                  </div>
                </fieldset>
              </v-col>
              <v-col cols="12" sm="6" md="4">
                <fieldset class="time-range">
                  <legend class="text-title-small mb-1">
                    {{ $t("to") }}
                  </legend>
                  <div class="d-flex ga-2">
                    <v-select
                      v-model="settings.endHour"
                      :items="hours"
                      :label="$t('timeUnit.hour')"
                    />
                    <v-select
                      v-model="settings.endMinute"
                      :items="minutes"
                      :label="$t('timeUnit.minute')"
                    />
                  </div>
                </fieldset>
              </v-col>
              <v-col cols="12" sm="6" md="4" class="align-self-end">
                <v-select
                  v-model="settings.sequence"
                  :items="sequences"
                  :label="$t('interval')"
                />
              </v-col>
            </v-row>
            <v-row v-if="jumpday.jumping && jumpday.slots">
              <v-col cols="6" sm="3">
                <v-select
                  v-model="addHour"
                  :items="hours"
                  :rules="[
                    (v) => (!!v && v > 0) || $t('rules.timeHasToBeSelected'),
                    timeExistsRule,
                  ]"
                  :label="$t('timeUnit.hour')"
                />
              </v-col>
              <v-col cols="6" sm="3">
                <v-select
                  v-model="addMinute"
                  :items="minutes"
                  :rules="[
                    (v) => !!v || $t('rules.timeHasToBeSelected'),
                    timeExistsRule,
                  ]"
                  :label="$t('timeUnit.minute')"
                />
              </v-col>
            </v-row>
            <v-row v-if="jumpday.jumping">
              <v-col cols="6" sm="3">
                <v-select
                  v-model="settings.tandem"
                  :items="counts"
                  :label="$t('tandem.tandems')"
                  :rules="[lessVideoThanTandemRule]"
                />
              </v-col>
              <v-col cols="6" sm="3">
                <v-select
                  v-model="settings.picOrVid"
                  :items="countsZero"
                  :label="$t('picOrVid.picOrVid')"
                  :rules="[
                    lessVideoThanTandemRule,
                    lessPicAndVidThanPicOrVidRule,
                  ]"
                />
              </v-col>
              <v-col cols="6" sm="3">
                <v-select
                  v-model="settings.picAndVid"
                  :items="countsZero"
                  :label="$t('picAndVid.picAndVid')"
                  :rules="[
                    lessVideoThanTandemRule,
                    lessPicAndVidThanPicOrVidRule,
                  ]"
                />
              </v-col>
              <v-col cols="6" sm="3">
                <v-select
                  v-model="settings.handcam"
                  :items="countsZero"
                  :label="$t('handcam.handcam')"
                  :rules="[lessVideoThanTandemRule]"
                />
              </v-col>
            </v-row>
            <div class="d-flex flex-wrap ga-2 mt-2">
              <v-btn
                v-if="jumpday.jumping && !jumpday.slots"
                color="primary"
                :loading="updating"
                :disabled="updating"
                @click="saveJumpday"
              >
                {{ $t("save") }}
              </v-btn>
              <v-btn
                v-if="jumpday.jumping && jumpday.slots"
                variant="tonal"
                prepend-icon="mdi-plus"
                :disabled="updating"
                @click="addSlot"
              >
                {{ $t("slot.add") }}
              </v-btn>
              <v-btn
                v-if="jumpday.jumping && jumpday.slots"
                color="primary"
                :loading="updating"
                :disabled="updating"
                @click="updateJumpday"
              >
                {{ $t("update") }}
              </v-btn>
              <v-btn
                v-if="!jumpday.jumping && jumpday.slots"
                color="error"
                variant="flat"
                prepend-icon="mdi-delete-outline"
                :loading="updating"
                :disabled="updating"
                @click="deleteJumpday"
              >
                {{ $t("jumpday.delete") }}
              </v-btn>
            </div>
          </div>
        </v-form>
      </v-card-text>
    </v-container>
  </v-card>
</template>

<script setup>
import { useNotify } from "@/composables/useNotify";
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useSettingsStore } from "@/stores/settings";
import { useJumpdayStore } from "@/stores/jumpday";
import { DateTime, Duration } from "luxon";

const notify = useNotify();
const props = defineProps({
  jumpday: {
    type: Object,
    default: function () {
      return { jumping: false };
    },
  },
});

const emit = defineEmits(["handle-jumpday-changed", "handle-dirty-jumpday"]);

const { t } = useI18n();
const auth = useAuth0();
const settingsStore = useSettingsStore();
const jumpdayStore = useJumpdayStore();

const settings = ref({
  startHour: "09",
  startMinute: "30",
  endHour: "18",
  endMinute: "00",
  tandem: 5,
  picOrVid: 0,
  picAndVid: 0,
  handcam: 0,
  sequence: "1:30",
});

const addHour = ref("08");
const addMinute = ref("00");
const hours = [
  "08",
  "09",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
];
const minutes = ["00", "15", "30", "45"];
const sequences = ["0:30", "1:00", "1:30", "2:00", "2:30"];
const updating = ref(false);
const valid = ref(false);
const loading = ref(false);
const form = ref(null);

const hasBookedAppointments = computed(() => {
  let count = 0;
  props.jumpday?.slots?.forEach(
    (s) =>
      typeof s.appointments !== "undefined" &&
      (count = count + s.appointments.length),
  );
  return count > 0;
});

const counts = computed(() => {
  return [...Array(11).keys()].filter((key) => key > 0);
});

const countsZero = computed(() => {
  return [...Array(11).keys()];
});

async function loadSettings() {
  loading.value = true;
  let result = await settingsStore.getSettings(
    await auth.getAccessTokenSilently(),
  );
  loading.value = false;
  if (result.payload != null) {
    settings.value.startHour =
      result.payload.adminSettings.tandemsFrom.split(":")[0];
    settings.value.startMinute =
      result.payload.adminSettings.tandemsFrom.split(":")[1];
    settings.value.endHour =
      result.payload.adminSettings.tandemsTo.split(":")[0];
    settings.value.endMinute =
      result.payload.adminSettings.tandemsTo.split(":")[1];
    settings.value.sequence = result.payload.adminSettings.interval;
    settings.value.tandem = result.payload.adminSettings.tandemCount;
    settings.value.picOrVid = result.payload.adminSettings.picOrVidCount;
    settings.value.picAndVid = result.payload.adminSettings.picAndVidCount;
    settings.value.handcam = result.payload.adminSettings.handcamCount;
  }
}

async function saveJumpday() {
  updating.value = true;

  settingsStore.updateLocalSettings(settings.value);

  let newJumpday = {
    date: props.jumpday.date,
    jumping: props.jumpday.jumping,
    slots: [],
  };

  let currentTime = DateTime.fromISO(
    settings.value.startHour + ":" + settings.value.startMinute,
  );
  let endTime = DateTime.fromISO(
    settings.value.endHour + ":" + settings.value.endMinute,
  );
  let duration = Duration.fromObject({
    hours: settings.value.sequence.split(":")[0],
    minutes: settings.value.sequence.split(":")[1],
  });

  while (currentTime < endTime) {
    let slot = {
      time: currentTime.toFormat("HH:mm"),
      tandemTotal: settings.value.tandem,
      picOrVidTotal: settings.value.picOrVid,
      picAndVidTotal: settings.value.picAndVid,
      handcamTotal: settings.value.handcam,
    };
    newJumpday.slots.push(slot);

    currentTime = currentTime.plus(duration);
  }

  let result = await jumpdayStore.addJumpday(
    newJumpday,
    await auth.getAccessTokenSilently(),
  );
  if (result.success) {
    onJumpdayChanged(result.payload.date);
  }
  updating.value = false;
  handleHint(result);
}

function onJumpdayChanged(date) {
  emit("handle-jumpday-changed", date);
}

async function updateJumpday() {
  updating.value = true;
  let result = await jumpdayStore.updateJumpday(
    props.jumpday,
    await auth.getAccessTokenSilently(),
  );
  onJumpdayChanged(props.jumpday.date);
  updating.value = false;
  handleHint(result);
}

function toggleJumping() {
  let localJumpday = JSON.parse(JSON.stringify(props.jumpday));
  localJumpday.jumping = !localJumpday.jumping;
  emit("handle-dirty-jumpday", localJumpday);
}

function handleHint(result) {
  if (result.success) {
    notify.success(t("jumpday.update.successful"));
  } else {
    notify.error(
      t("jumpday.update.error", {
        message: result.message,
      }),
    );
  }
}

function timeExistsRule() {
  let duplicateSlot = props.jumpday.slots.filter(
    (s) =>
      s.time ===
      DateTime.fromISO(addHour.value + ":" + addMinute.value).toFormat("HH:mm"),
  );
  return duplicateSlot.length === 0 || t("rules.slotExists");
}

function lessVideoThanTandemRule() {
  if (
    settings.value.tandem < settings.value.picOrVid ||
    settings.value.tandem < settings.value.picAndVid ||
    settings.value.tandem < settings.value.handcam
  ) {
    return t("rules.moreVideoThanTandemSlots");
  }
  return true;
}

function lessPicAndVidThanPicOrVidRule() {
  if (settings.value.picOrVid < settings.value.picAndVid) {
    return t("rules.morePicAndVidThanPicOrVidSlots");
  }
  return true;
}

async function addSlot() {
  const { valid } = await form.value.validate();
  if (valid) {
    let slot = {
      time: DateTime.fromISO(addHour.value + ":" + addMinute.value).toFormat(
        "HH:mm",
      ),
      tandemTotal: settings.value.tandem,
      picOrVidTotal: settings.value.picOrVid,
      picAndVidTotal: settings.value.picAndVid,
      handcamTotal: settings.value.handcam,
    };
    let localJumpday = JSON.parse(JSON.stringify(props.jumpday));
    localJumpday.slots.push(slot);
    emit("handle-dirty-jumpday", localJumpday);
  }
}

async function deleteJumpday() {
  updating.value = true;
  let result = await jumpdayStore.deleteJumpday(
    props.jumpday.date,
    await auth.getAccessTokenSilently(),
  );
  onJumpdayChanged(props.jumpday.date);
  updating.value = false;
  handleHint(result);
}

onMounted(async () => {
  await loadSettings();
});
</script>

<style scoped>
/* groups hour + minute under "from" / "to"; no visual frame */
.time-range {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
</style>
