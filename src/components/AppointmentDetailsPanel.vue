<template>
  <v-card
    variant="outlined"
    class="booking-summary"
  >
    <dl>
      <div
        v-if="appointment.selectedDate"
        class="summary-row"
      >
        <dt>
          <v-icon
            icon="mdi-calendar-clock"
            size="small"
            class="summary-icon"
            aria-hidden="true"
          />
          {{ $t("appointment.appointment") }}
        </dt>
        <dd>
          {{ $d(getDate(appointment.selectedDate), "dateYearMonthDayWeekdayLong") }}, {{ appointment.selectedTime }}
        </dd>
        <dd
          v-if="editable"
          class="summary-edit"
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('appointment.appointment')}`"
            @click="emit('edit', 'date')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </dd>
      </div>

      <div class="summary-row">
        <dt>
          <v-icon
            icon="mdi-parachute"
            size="small"
            class="summary-icon"
            aria-hidden="true"
          />
          {{ $t("booking.services") }}
        </dt>
        <dd>{{ appointment.tandem }}× {{ $t("tandem.tandem") }}</dd>
        <dd v-if="appointment.picOrVid > 0">
          {{ appointment.picOrVid }}× {{ $t("picOrVid.picOrVid") }}
        </dd>
        <dd v-if="commonSettings?.picAndVidEnabled && appointment.picAndVid > 0">
          {{ appointment.picAndVid }}× {{ $t("picAndVid.picAndVid") }}
        </dd>
        <dd v-if="appointment.handcam > 0">
          {{ appointment.handcam }}× {{ $t("handcam.handcam") }}
        </dd>
        <dd
          v-if="editable"
          class="summary-edit"
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('booking.services')}`"
            @click="emit('edit', 'selection')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </dd>
      </div>

      <div class="summary-row">
        <dt>
          <v-icon
            icon="mdi-account"
            size="small"
            class="summary-icon"
            aria-hidden="true"
          />
          {{ $t("contactData") }}
        </dt>
        <dd>{{ appointment.customer.firstName }} {{ appointment.customer.lastName }}</dd>
        <dd>{{ appointment.customer.email }}</dd>
        <dd>{{ appointment.customer.tel }}</dd>
        <dd>{{ appointment.customer.zip }} {{ appointment.customer.city }}</dd>
        <dd
          v-if="editable"
          class="summary-edit"
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('contactData')}`"
            @click="emit('edit', 'details')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </dd>
      </div>

      <div
        v-if="!isAdminOrModerator"
        class="summary-row"
      >
        <dt>
          <v-icon
            icon="mdi-account-multiple"
            size="small"
            class="summary-icon"
            aria-hidden="true"
          />
          {{ $t("jumperData") }}
        </dt>
        <dd
          v-for="(jumper, i) in appointment.customer.jumpers"
          :key="i"
        >
          {{ jumper.firstName }} {{ jumper.lastName }}<template v-if="getDate(jumper.dateOfBirth)">
            ({{ $d(getDate(jumper.dateOfBirth), "dateYearMonthDayShort") }})
          </template>
        </dd>
        <dd
          v-if="editable"
          class="summary-edit"
        >
          <v-btn
            variant="text"
            size="small"
            :aria-label="`${$t('booking.edit')}: ${$t('jumperData')}`"
            @click="emit('edit', 'details')"
          >
            {{ $t("booking.edit") }}
          </v-btn>
        </dd>
      </div>

      <div
        v-if="isAdminOrModerator"
        class="summary-row"
      >
        <dt>
          <v-icon
            icon="mdi-note-text-outline"
            size="small"
            class="summary-icon"
            aria-hidden="true"
          />
          {{ $t("notes") }}
        </dt>
        <dd>{{ appointment.note }}</dd>
      </div>
    </dl>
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
/* label and values on the left, the edit button centred on the right */
.summary-row {
  display: grid;
  grid-template-columns: 1fr auto;
  column-gap: 16px;
  padding: 10px 16px;
  overflow-wrap: anywhere;
}

.summary-row dt {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.summary-row dd {
  grid-column: 1;
  margin: 0;
}

.summary-row dd.summary-edit {
  grid-column: 2;
  grid-row: 1 / span 10;
  align-self: center;
}

.summary-icon {
  margin-right: 8px;
  vertical-align: text-bottom;
}

/* phones: the icons are decorative, give the values the room */
@media (max-width: 599px) {
  .summary-icon {
    display: none;
  }
}
</style>
