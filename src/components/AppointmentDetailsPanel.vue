<template>
  <v-card
    variant="outlined"
    class="booking-summary"
  >
    <v-list
      lines="two"
      role="none"
    >
      <v-list-item
        v-if="appointment.selectedDate"
        role="none"
        prepend-icon="mdi-calendar-clock"
      >
        <v-list-item-title class="text-medium-emphasis">
          {{ $t("appointment.appointment") }}
        </v-list-item-title>
        <div class="text-body-1">
          {{ $d(getDate(appointment.selectedDate), "dateYearMonthDayWeekdayLong") }}, {{ appointment.selectedTime }}
        </div>
        <template
          v-if="editable"
          #append
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('appointment.appointment')}`"
            @click="emit('edit', 'date')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </template>
      </v-list-item>

      <v-list-item
        role="none"
        prepend-icon="mdi-parachute"
      >
        <v-list-item-title class="text-medium-emphasis">
          {{ $t("booking.services") }}
        </v-list-item-title>
        <div class="text-body-1">
          <div>{{ appointment.tandem }}× {{ $t("tandem.tandem") }}</div>
          <div v-if="appointment.picOrVid > 0">
            {{ appointment.picOrVid }}× {{ $t("picOrVid.picOrVid") }}
          </div>
          <div v-if="commonSettings?.picAndVidEnabled && appointment.picAndVid > 0">
            {{ appointment.picAndVid }}× {{ $t("picAndVid.picAndVid") }}
          </div>
          <div v-if="appointment.handcam > 0">
            {{ appointment.handcam }}× {{ $t("handcam.handcam") }}
          </div>
        </div>
        <template
          v-if="editable"
          #append
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('booking.services')}`"
            @click="emit('edit', 'selection')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </template>
      </v-list-item>

      <v-list-item
        role="none"
        prepend-icon="mdi-account"
      >
        <v-list-item-title class="text-medium-emphasis">
          {{ $t("contactData") }}
        </v-list-item-title>
        <div class="text-body-1">
          <div>{{ appointment.customer.firstName }} {{ appointment.customer.lastName }}</div>
          <div>{{ appointment.customer.email }}</div>
          <div>{{ appointment.customer.tel }}</div>
          <div>{{ appointment.customer.zip }} {{ appointment.customer.city }}</div>
        </div>
        <template
          v-if="editable"
          #append
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('contactData')}`"
            @click="emit('edit', 'details')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </template>
      </v-list-item>

      <v-list-item
        v-if="!isAdminOrModerator"
        role="none"
        prepend-icon="mdi-account-multiple"
      >
        <v-list-item-title class="text-medium-emphasis">
          {{ $t("jumperData") }}
        </v-list-item-title>
        <ul class="text-body-1 jumper-list">
          <li
            v-for="(jumper, i) in appointment.customer.jumpers"
            :key="i"
          >
            {{ jumper.firstName }} {{ jumper.lastName }}<template v-if="getDate(jumper.dateOfBirth)">
              ({{ $d(getDate(jumper.dateOfBirth), "dateYearMonthDayShort") }})
            </template>
          </li>
        </ul>
        <template
          v-if="editable"
          #append
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('jumperData')}`"
            @click="emit('edit', 'details')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </template>
      </v-list-item>

      <v-list-item
        v-if="isAdminOrModerator"
        role="none"
        prepend-icon="mdi-note-text-outline"
      >
        <v-list-item-title class="text-medium-emphasis">
          {{ $t("notes") }}
        </v-list-item-title>
        <div class="text-body-1">
          {{ appointment.note }}
        </div>
      </v-list-item>
    </v-list>
  </v-card>
</template>

<script setup>
import { computed } from "vue";
import { useAuth0 } from "@auth0/auth0-vue";
import { DateTime } from "luxon";
import { roleUtil } from "../shared/roles";
import { useSettingsStore } from "@/stores/settings";

defineProps({
  appointment: {
    type: Object,
    default: () => {},
  },
  // show "edit" buttons that jump back to the matching booking step
  editable: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["edit"]);

const auth = useAuth0();
const settingsStore = useSettingsStore();

const commonSettings = computed(() => settingsStore.commonSettings);
const isAdminOrModerator = computed(() => roleUtil.isAdminOrModerator(auth));

function getDate(date) {
  if (!date) return null;
  const dt = DateTime.fromISO(date);
  return dt.isValid ? dt.toJSDate() : null;
}
</script>

<style scoped>
.jumper-list {
  list-style: none;
  padding: 0;
}

/* values wrap instead of being cut off like list subtitles */
.booking-summary :deep(.v-list-item__content) {
  white-space: normal;
  overflow-wrap: anywhere;
}

/* phones: the icons are decorative, give the values the room */
@media (max-width: 599px) {
  .booking-summary :deep(.v-list-item__prepend) {
    display: none;
  }
}
</style>
