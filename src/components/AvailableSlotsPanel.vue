<template>
  <div>
    <v-alert
      v-if="slots.length === 0"
      type="info"
    >
      {{
        $t("slot.noFreeFound")
      }}
    </v-alert>
    <v-expansion-panels>
      <v-expansion-panel
        v-for="month in getMonthsForSlots"
        :key="month"
      >
        <v-expansion-panel-title>
          {{
            $d(getDate(month), "dateYearMonthLong")
          }}
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-expansion-panels>
            <v-expansion-panel
              v-for="slot in slotsInMonth(month)"
              :key="slot.date"
            >
              <v-expansion-panel-title>
                {{
                  $d(getDate(slot.date), "dateYearMonthDayWeekdayLong")
                }}
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <v-list>
                  <v-list-item
                    v-for="time in slot.times"
                    :key="time"
                    :link="true"
                    @click="selectSlot(slot.date, time)"
                  >
                    <v-list-item-title>{{ time }}</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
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
});

const emit = defineEmits(["on-slot-selected"]);

const getMonthsForSlots = computed(() => {
  let arrayOfSlots = [
    ...new Set(
      props.slots
        .filter(isTodayOrLater)
        .map((slot) => DateTime.fromISO(slot.date).toFormat("yyyy-MM"))
    ),
  ];
  return arrayOfSlots.sort(function (a, b) {
    if (a === null) return 1;
    if (b === null) return -1;
    return DateTime.fromISO(a).toJSDate() - DateTime.fromISO(b).toJSDate();
  });
});

// Slot dates are days (YYYY-MM-DD): keep today and later, drop past days.
function isTodayOrLater(slot) {
  return DateTime.fromISO(slot.date) >= DateTime.now().startOf("day");
}

function selectSlot(date, time) {
  emit("on-slot-selected", date, time);
}

function getDate(date) {
  return DateTime.fromISO(date).toJSDate();
}

function slotsInMonth(month) {
  return props.slots
    .filter(
      (slot) =>
        DateTime.fromISO(slot.date).hasSame(
          DateTime.fromISO(month),
          "month"
        ) && isTodayOrLater(slot)
    )
    .sort(function (a, b) {
      if (a === null) return 1;
      if (b === null) return -1;
      return (
        DateTime.fromISO(a.date).toJSDate() -
        DateTime.fromISO(b.date).toJSDate()
      );
    });
}
</script>
