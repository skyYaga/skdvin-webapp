<template>
  <div class="assignment-day py-2">
    <v-form ref="form">
      <v-checkbox
        :model-value="assignment.assigned"
        :readonly="!isEditable"
        :disabled="!isEditable"
        :label="$d(getDate(day), 'dateYearMonthDayWeekdayLong')"
        density="compact"
        hide-details
        @update:model-value="updateAssignment('assigned', $event)"
      />
      <div v-if="assignment.assigned" class="assignment-details">
        <v-checkbox
          :model-value="assignment.allday"
          :readonly="!isEditable"
          :disabled="!isEditable"
          :label="$t('allDay')"
          density="compact"
          hide-details
          @update:model-value="updateAssignment('allday', $event)"
        />
        <div v-if="!assignment.allday" class="d-flex ga-2 mt-2">
          <v-text-field
            :model-value="assignment.from"
            :label="$t('from')"
            placeholder="HH:MM"
            prepend-inner-icon="mdi-clock-outline"
            density="compact"
            hide-details="auto"
            :readonly="!isEditable"
            :disabled="!isEditable"
            :rules="rules"
            @update:model-value="updateAssignment('from', $event)"
          />
          <v-text-field
            :model-value="assignment.to"
            :label="$t('to')"
            placeholder="HH:MM"
            prepend-inner-icon="mdi-clock-outline"
            density="compact"
            hide-details="auto"
            :readonly="!isEditable"
            :disabled="!isEditable"
            :rules="rules"
            @update:model-value="updateAssignment('to', $event)"
          />
        </div>
        <v-textarea
          :model-value="assignment.note"
          :label="$t('notes')"
          :readonly="!isEditable"
          :disabled="!isEditable"
          class="mt-2"
          density="compact"
          hide-details
          rows="1"
          variant="outlined"
          auto-grow
          @update:model-value="updateAssignment('note', $event)"
        />
      </div>
    </v-form>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { DateTime } from "luxon";

const props = defineProps({
  assignment: {
    type: Object,
    default: () => ({}),
  },
  day: {
    type: String,
    default: () => DateTime.now().toJSDate(),
  },
  selfAssign: { type: Boolean, default: false },
  selfAssignmentMode: { type: String, default: "" },
});

const emit = defineEmits(["update-assignment"]);

const { t } = useI18n();

const form = ref(null);
const initiallyAssigned = ref(false);

const isEditable = computed(() => {
  if (!props.selfAssign) {
    return true;
  }
  if (props.selfAssign && props.selfAssignmentMode === "WRITE_DELETE") {
    return true;
  }
  if (props.selfAssign && props.selfAssignmentMode === "NODELETE") {
    if (!initiallyAssigned.value) {
      return true;
    }
  }
  return false;
});

const rules = computed(() => {
  const rulesArray = [];

  const rule = (v) =>
    v === null ||
    v === "" ||
    (v !== null &&
      /[0-9]{2}:[0-9]{2}/.test(v) &&
      DateTime.fromISO(v).isValid) ||
    t("rules.invalidTime");
  rulesArray.push(rule);

  if (
    props.assignment.from !== null &&
    props.assignment.to !== null &&
    props.assignment.from !== "" &&
    props.assignment.to !== ""
  ) {
    const beforeRule = () =>
      DateTime.fromISO(props.assignment.from) <
        DateTime.fromISO(props.assignment.to) || t("rules.fromSmallerTo");
    rulesArray.push(beforeRule);
  }

  return rulesArray;
});

const getDate = (date) => {
  return DateTime.fromISO(date).toJSDate();
};

const updateAssignment = (field, value) => {
  let tmpAssignment = JSON.parse(JSON.stringify(props.assignment));
  tmpAssignment[field] = value;
  if (tmpAssignment.allday) {
    tmpAssignment.from = null;
    tmpAssignment.to = null;
  }
  emit("update-assignment", props.day, tmpAssignment);
};

const validateField = () => {
  form.value?.validate();
};

watch(() => props.assignment.from, validateField);
watch(() => props.assignment.to, validateField);

onMounted(() => {
  initiallyAssigned.value = props.assignment.assigned;
});
</script>

<style scoped>
/* details belong to the day above: indented, no negative margins */
.assignment-details {
  padding-left: 32px;
}

.assignment-day + .assignment-day {
  border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
