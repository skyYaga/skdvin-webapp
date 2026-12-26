<template>
  <v-row>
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
    <v-col>
      <v-card>
        <v-card-title>
          {{
            $t("videoflyer.assignment", {
              firstName: videoflyer.firstName,
              lastName: videoflyer.lastName,
            })
          }}
        </v-card-title>
        <v-card-text>
          <v-row
            v-if="editable"
            class="ma-1"
          >
            <v-col>
              <v-btn @click="selectAll">
                {{ $t("jumpday.selectAll") }}
              </v-btn>
              <v-btn
                class="ml-2"
                @click="selectNone"
              >
                {{
                  $t("jumpday.selectNone")
                }}
              </v-btn>
            </v-col>
          </v-row>
          <v-row v-if="loading">
            <v-alert type="info">
              <v-progress-circular indeterminate />
              {{ message }}
            </v-alert>
          </v-row>
          <v-row class="ma-1">
            <v-col
              v-for="month in jumpMonths()"
              :key="month"
              :lg="3"
              :md="4"
              :sm="6"
              :cols="12"
            >
              <v-card>
                <v-card-title>
                  {{
                    $d(getDate(month), "dateYearMonthLong")
                  }}
                </v-card-title><v-card-text>
                  <AssignmentSelectionPanel
                    v-for="day in jumpdaysInMonth(month)"
                    :key="day"
                    class="mt-n5"
                    :assignment="videoflyerDetails.assignments[day]"
                    :day="day"
                    :self-assign="selfAssign"
                    :self-assignment-mode="selfAssignmentMode"
                    @update-assignment="updateLocalVideoflyerAssignment"
                  />
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
          <v-row v-if="editable">
            <v-spacer />
            <v-btn
              color="primary"
              class="ma-6"
              :disabled="loading || updating"
              :loading="loading || updating"
              @click="updateAssignments"
            >
              {{ $t("update") }}
            </v-btn>
          </v-row>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuth0 } from '@auth0/auth0-vue';
import { useVideoflyerStore } from "@/stores/videoflyer";
import { DateTime } from "luxon";
import { converters } from "../shared/converters";
import AssignmentSelectionPanel from "./AssignmentSelectionPanel.vue";

const props = defineProps({
  videoflyer: {
    type: Object,
    default: () => ({}),
  },
  selfAssign: { type: Boolean, default: false },
  selfAssignmentMode: { type: String, default: "" },
});

const { t } = useI18n();
const auth = useAuth0();
const videoflyerStore = useVideoflyerStore();

const message = ref("");
const loading = ref(false);
const updating = ref(false);
const videoflyerDetails = ref({});
const showHint = ref(false);
const hintText = ref("");
const hintColor = ref("");

const editable = computed(() => {
  return props.selfAssignmentMode !== "READONLY";
});

const loadVideoflyer = async () => {
  message.value = t("videoflyer.loading");

  if (props.selfAssign) {
    videoflyerDetails.value = props.videoflyer;
  } else {
    let result = await videoflyerStore.getVideoflyerDetails(
      props.videoflyer.id,
      await auth.getAccessTokenSilently()
    );
    videoflyerDetails.value = result.payload;
  }

  message.value = "";
};

const getDate = (month) => {
  return DateTime.fromISO(month).toJSDate();
};

const jumpMonths = () => {
  return converters.sortedJumpMonths(videoflyerDetails.value);
};

const jumpdaysInMonth = (month) => {
  return converters.sortedJumpdaysInMonth(videoflyerDetails.value, month);
};

const updateAssignments = async () => {
  updating.value = true;
  let result;
  if (props.selfAssign) {
    result = await videoflyerStore.updateMeVideoflyerAssigments(
      videoflyerDetails.value,
      await auth.getAccessTokenSilently()
    );
  } else {
    result = await videoflyerStore.updateVideoflyerAssigments(
      videoflyerDetails.value,
      await auth.getAccessTokenSilently()
    );
  }

  if (result.success) {
    hintText.value = t("videoflyer.update.successful");
    hintColor.value = "success";
  } else {
    hintText.value = t("videoflyer.update.error");
    hintColor.value = "error";
  }
  showHint.value = true;
  updating.value = false;
};

const selectAll = () => {
  Object.values(videoflyerDetails.value.assignments).forEach(
    (assignment) => {
      assignment.assigned = true;
    }
  );
};

const selectNone = () => {
  Object.values(videoflyerDetails.value.assignments).forEach(
    (assignment) => {
      assignment.assigned = false;
    }
  );
};

const updateLocalVideoflyerAssignment = (day, assignment) => {
  videoflyerDetails.value.assignments[day] = assignment;
};

watch(() => props.videoflyer, loadVideoflyer);

onMounted(async () => {
  loading.value = true;
  await loadVideoflyer();
  loading.value = false;
});
</script>
