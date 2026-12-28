<template>
  <v-data-table
    :headers="headers"
    :items="rows"
    item-value="appointmentId"
    :items-per-page="-1"
    :sort-by="[{ key: 'time', order: 'asc' }]"
    mobile-breakpoint="md"
    density="compact"
    hide-default-footer
    class="appointment-table"
  >
    <template #[`item.customer`]="{ item }">
      <router-link
        class="appointment-link"
        :to="{
          name: 'appointment-details',
          params: { id: item.appointmentId },
        }"
      >
        {{ item.appointmentId }} {{ item.customerName }}
      </router-link>
    </template>
    <template #[`item.note`]="{ item }">
      <span class="note">{{ item.note }}</span>
    </template>
    <template #[`item.state`]="{ item }">
      <AppointmentStateChip :state="item.state" />
    </template>
    <template #[`item.actions`]="{ item }">
      <AppointmentStateToggle :appointment="item.appointment" />
    </template>
  </v-data-table>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { DateTime } from "luxon";
import AppointmentStateChip from "./AppointmentStateChip.vue";
import AppointmentStateToggle from "./AppointmentStateToggle.vue";

// Compact view for busy days: one row per appointment, sortable by column.
const props = defineProps({
  appointments: { type: Array, default: () => [] },
  picAndVidEnabled: { type: Boolean, default: false },
});

const { t } = useI18n();

const headers = computed(() => [
  { title: t("time"), key: "time" },
  { title: t("name"), key: "customer", sortable: false },
  { title: t("tandem.tandem"), key: "tandem", align: "end" },
  { title: t("picOrVid.picOrVid"), key: "picOrVid", align: "end" },
  ...(props.picAndVidEnabled
    ? [{ title: t("picAndVid.picAndVid"), key: "picAndVid", align: "end" }]
    : []),
  { title: t("handcam.handcam"), key: "handcam", align: "end" },
  { title: t("note"), key: "note", sortable: false },
  { title: t("appointmentsView.state"), key: "state" },
  { title: t("appointmentsView.changeState"), key: "actions", sortable: false },
]);

const rows = computed(() =>
  props.appointments.filter(Boolean).map((a) => ({
    appointmentId: a.appointmentId,
    time: DateTime.fromISO(a.date).toFormat("HH:mm"),
    customerName:
      `${a.customer?.firstName ?? ""} ${a.customer?.lastName ?? ""}`.trim(),
    tandem: a.tandem,
    picOrVid: a.picOrVid,
    picAndVid: a.picAndVid,
    handcam: a.handcam,
    note: a.note,
    state: a.state || "CONFIRMED",
    appointment: a,
  })),
);
</script>

<style scoped>
.note {
  white-space: pre-line;
}
</style>
