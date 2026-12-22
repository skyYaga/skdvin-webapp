<template>
  <v-data-table
    :headers="researchTableHeaders"
    :items="getGroupSlots"
    show-expand
    single-expand
  >
    <template #expanded-item="{ headers, item }">
      <td :colspan="headers.length">
        <v-table class="my-5">
          <thead>
            <tr>
              <th scope="col">
                {{ $t("time") }}
              </th>
              <th scope="col">
                {{ $t("tandem.available") }}
              </th>
              <th scope="col">
                {{ $t("picOrVid.available") }}
              </th>
              <th scope="col">
                {{ $t("picAndVid.available") }}
              </th>
              <th scope="col">
                {{ $t("handcam.available") }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="slot in item.slots"
              :key="slot.time"
            >
              <td>{{ slot.time }}</td>
              <td>{{ slot.tandemAvailable }}</td>
              <td>{{ slot.picOrVidAvailable }}</td>
              <td>{{ slot.picAndVidAvailable }}</td>
              <td>{{ slot.handcamAvailable }}</td>
            </tr>
          </tbody>
        </v-table>
      </td>
    </template>
  </v-data-table>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { DateTime } from "luxon";
import { useAppointmentsStore } from "@/stores/appointments";

const { t, d } = useI18n();
const appointmentsStore = useAppointmentsStore();

const researchTableHeaders = [
  { title: t("date"), key: "date" },
  { title: t("slot.count"), key: "slots.length" },
  { title: t("firstTime"), key: "firstTime" },
  { title: t("lastTime"), key: "lastTime" },
  { title: t("tandem.available"), key: "tandemAvailable" },
  { title: t("picOrVid.available"), key: "picOrVidAvailable" },
  { title: t("picAndVid.available"), key: "picAndVidAvailable" },
  { title: t("handcam.available"), key: "handcamAvailable" },
];

const getGroupSlots = computed(() => {
  let groupSlots = JSON.parse(JSON.stringify(appointmentsStore.groupSlots));
  groupSlots.sort(function (a, b) {
    if (a === null) return 1;
    if (b === null) return -1;
    return new Date(a.date) - new Date(b.date);
  });
  groupSlots.forEach((slot, index) => {
    slot.date = d(
      DateTime.fromISO(slot.date).toJSDate(),
      "dateYearMonthDayWeekdayLong"
    );
    slot.id = index;
  });
  return groupSlots;
});
</script>
