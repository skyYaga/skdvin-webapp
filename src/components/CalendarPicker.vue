<template>
  <v-date-picker
    v-model="picker"
    title=""
    :multiple="multiple"
    :readonly="readonly"
    :disabled="disabled"
    :events="jumpdayDates"
    event-color="success"
    :first-day-of-week="1"
    @update:month="onMonthUpdate"
    @update:year="onYearUpdate"
  />
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useJumpdayStore } from "@/stores/jumpday";
import { DateTime } from "luxon";

const props = defineProps({
  date: {
    type: String,
    default: new Date().toISOString().substring(0, 10),
  },
});

const emit = defineEmits(["handle-date-selection", "handle-month-change"]);

const jumpdayStore = useJumpdayStore();

const picker = ref(props.date);
const multiple = ref(false);
const readonly = ref(false);
const disabled = ref(false);
// Track the currently displayed year so onMonthUpdate can form YYYY-MM even
// when Vuetify 3 fires @update:month with just a 0-indexed number (no year).
const displayYear = ref(
  props.date ? parseInt(props.date.substring(0, 4)) : new Date().getFullYear(),
);

const jumpdayDates = computed(() => jumpdayStore.jumpdays.map((j) => j.date));

watch(picker, (newDate, oldDate) => {
  // Only emit if the date actually changed
  if (newDate !== oldDate) {
    onDateSelection(newDate);
  }
});

// Update picker when the date prop changes
watch(
  () => props.date,
  (newDate, oldDate) => {
    if (newDate && newDate !== oldDate && newDate !== picker.value) {
      picker.value = newDate;
    }
  },
  { immediate: true },
);

function onDateSelection(date) {
  // Ensure we always emit a YYYY-MM-DD string, regardless of what the picker gives us
  let dateString;
  if (date instanceof Date) {
    // Convert Date object to YYYY-MM-DD in local timezone
    dateString = DateTime.fromJSDate(date).toISODate();
  } else if (typeof date === "string") {
    // If it's already a string, ensure it's in the right format
    dateString = DateTime.fromISO(date).toISODate();
  } else {
    dateString = date;
  }
  emit("handle-date-selection", dateString);
}

function onYearUpdate(year) {
  displayYear.value = year;
}

function onMonthUpdate(yearMonth) {
  let formattedMonth;

  if (typeof yearMonth === "number") {
    // Vuetify 3 fires @update:month with a 0-indexed month number (0 = January)
    const monthStr = String(yearMonth + 1).padStart(2, "0");
    formattedMonth = `${displayYear.value}-${monthStr}`;
  } else if (
    typeof yearMonth === "object" &&
    yearMonth.year &&
    yearMonth.month
  ) {
    // Format: { year: 2024, month: 1 } where month is 1-12
    const monthStr = String(yearMonth.month).padStart(2, "0");
    formattedMonth = `${yearMonth.year}-${monthStr}`;
  } else if (typeof yearMonth === "string") {
    if (/^\d{4}-\d{2}$/.test(yearMonth)) {
      formattedMonth = yearMonth;
    } else if (/^\d{4}-\d{1}$/.test(yearMonth)) {
      const [year, month] = yearMonth.split("-");
      formattedMonth = `${year}-${month.padStart(2, "0")}`;
    }
  }

  if (formattedMonth) {
    emit("handle-month-change", formattedMonth);
  }
}
</script>

<style scoped>
:deep(.v-picker-title) {
  display: none !important;
}
</style>
