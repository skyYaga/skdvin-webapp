<template>
  <div class="available-slots">
    <v-alert
      v-if="visibleSlots.length === 0"
      type="info"
    >
      {{ $t("slot.noFreeFound") }}
    </v-alert>
    <!-- announced by screen readers when the search result arrives -->
    <p
      v-else
      class="text-body-2 text-medium-emphasis mb-2"
      aria-live="polite"
    >
      {{ $t("booking.slotsFound", { count: slotCount }, slotCount) }}
    </p>
    <section
      v-for="month in getMonthsForSlots"
      :key="month"
      class="mb-2"
    >
      <h3
        v-if="getMonthsForSlots.length > 1"
        class="text-overline text-medium-emphasis mt-2"
      >
        {{ $d(getDate(month), "dateYearMonthLong") }}
      </h3>
      <div
        v-for="slot in slotsInMonth(month)"
        :key="slot.date"
        class="slot-day py-2"
      >
        <h4
          :id="`slot-day-${slot.date}`"
          class="text-subtitle-1 font-weight-medium mb-1"
        >
          {{ $d(getDate(slot.date), "dateYearMonthDayWeekdayLong") }}
        </h4>
        <fieldset
          :aria-labelledby="`slot-day-${slot.date}`"
          class="slot-times d-flex flex-wrap ga-2"
        >
          <v-btn
            v-for="time in slot.times"
            :key="time"
            :variant="isSelected(slot.date, time) ? 'flat' : 'outlined'"
            :color="isSelected(slot.date, time) ? 'primary' : undefined"
            :aria-pressed="isSelected(slot.date, time) ? 'true' : 'false'"
            size="large"
            min-width="88"
            rounded="lg"
            @click="selectSlot(slot.date, time)"
          >
            {{ time }}
          </v-btn>
        </fieldset>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { DateTime } from "luxon";

const props = defineProps({
  slots: {
    type: Array,
    default: () => [],
  },
  // currently chosen slot, highlighted in the list
  selectedDate: { type: String, default: null },
  selectedTime: { type: String, default: null },
});

const emit = defineEmits(["on-slot-selected"]);

// Slot dates are days (YYYY-MM-DD): keep today and later, drop past days.
function isTodayOrLater(slot) {
  return DateTime.fromISO(slot.date) >= DateTime.now().startOf("day");
}

const visibleSlots = computed(() =>
  props.slots
    .filter(isTodayOrLater)
    .slice()
    .sort((a, b) => DateTime.fromISO(a.date) - DateTime.fromISO(b.date))
);

const slotCount = computed(() =>
  visibleSlots.value.reduce((n, slot) => n + (slot.times?.length ?? 0), 0)
);

const getMonthsForSlots = computed(() => [
  ...new Set(
    visibleSlots.value.map((slot) => DateTime.fromISO(slot.date).toFormat("yyyy-MM"))
  ),
]);

function slotsInMonth(month) {
  return visibleSlots.value.filter((slot) =>
    DateTime.fromISO(slot.date).hasSame(DateTime.fromISO(month), "month")
  );
}

function isSelected(date, time) {
  return props.selectedDate === date && props.selectedTime === time;
}

function selectSlot(date, time) {
  emit("on-slot-selected", date, time);
}

function getDate(date) {
  return DateTime.fromISO(date).toJSDate();
}

defineExpose({ getMonthsForSlots, slotsInMonth });
</script>

<style scoped>
/* fieldset groups the times of a day; no visual frame */
.slot-times {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
</style>
