<template>
  <v-container>
    <v-form ref="form">
      <v-row>
        <v-checkbox
          :model-value="assignment.assigned"
          :readonly="!isEditable"
          :disabled="!isEditable"
          :label="$d(getDate(day), 'dateYearMonthDayWeekdayLong')"
          @update:model-value="updateAssignment('assigned', $event)"
        ></v-checkbox
      ></v-row>
      <v-row>
        <v-checkbox
          v-if="assignment.assigned"
          :model-value="assignment.allday"
          :readonly="!isEditable"
          :disabled="!isEditable"
          class="pl-5 mt-n4"
          :label="$t('allDay')"
          @update:model-value="updateAssignment('allday', $event)"
        ></v-checkbox
      ></v-row>
      <v-row v-if="assignment.assigned && !assignment.allday">
        <v-col :lg="6" :sm="12">
          <v-text-field
            :model-value="assignment.from"
            class="pl-2 mt-n7"
            :label="$t('from')"
            placeholder="HH:MM"
            prepend-icon="mdi-clock-outline"
            :readonly="!isEditable"
            :disabled="!isEditable"
            :rules="rules"
            @update:model-value="updateAssignment('from', $event)"
          ></v-text-field>
        </v-col>
        <v-col :lg="6" :sm="12">
          <v-text-field
            :model-value="assignment.to"
            class="pl-2 mt-n7"
            :label="$t('to')"
            placeholder="HH:MM"
            prepend-icon="mdi-clock-outline"
            :readonly="!isEditable"
            :disabled="!isEditable"
            :rules="rules"
            @update:model-value="updateAssignment('to', $event)"
          ></v-text-field>
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <v-textarea
            v-if="assignment.assigned"
            :model-value="assignment.note"
            class="pl-2 mt-n5"
            :label="$t('notes')"
            :readonly="!isEditable"
            :disabled="!isEditable"
            rows="1"
            variant="outlined"
            auto-grow
            @update:model-value="updateAssignment('note', $event)"
          ></v-textarea>
        </v-col>
      </v-row>
    </v-form>
  </v-container>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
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

const emit = defineEmits(['update-assignment']);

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
        DateTime.fromISO(props.assignment.to) ||
      t("rules.fromSmallerTo");
    rulesArray.push(beforeRule);
  }

  return rulesArray;
});

const getDate = (date) => {
  return DateTime.fromISO(date).toJSDate();
};

const allowedStep = (m) => m % 15 === 0;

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
