<template>
  <v-row>
    <v-col
      :cols="12"
      :lg="3"
      :md="4"
      :sm="6"
    >
      <v-card>
        <v-card-title>{{ $t("appointment.appointment") }}</v-card-title>
        <v-card-text>
          <div>
            <span>{{ $t("tandem.tandem") }}: {{ appointment.tandem }}</span>
          </div>
          <div>
            <span>{{ $t("picOrVid.picOrVid") }}: {{ appointment.picOrVid }}</span>
          </div>
          <div v-if="commonSettings.picAndVidEnabled">
            <span>{{ $t("picAndVid.picAndVid") }}:
              {{ appointment.picAndVid }}</span>
          </div>
          <div>
            <span>{{ $t("handcam.handcam") }}: {{ appointment.handcam }}</span>
          </div>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col
      :cols="12"
      :lg="4"
      :md="4"
      :sm="6"
    >
      <v-card>
        <v-card-title>{{ $t("contactData") }}</v-card-title>
        <v-card-text>
          <span>{{ appointment.customer.firstName }}
            {{ appointment.customer.lastName }}</span><br>
          <span>{{ appointment.customer.email }}</span><br>
          <span>{{ appointment.customer.tel }}</span><br>
          <span>{{ appointment.customer.plz }}
            {{ appointment.customer.city }}</span>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col
      v-if="!isAdminOrModerator"
      :cols="12"
      :lg="4"
      :md="4"
      :sm="6"
    >
      <v-card>
        <v-card-title>{{ $t("jumperData") }}</v-card-title>
        <v-card-text>
          <ul
            v-for="(jumper, i) in appointment.customer.jumpers"
            :key="i"
          >
            <li>
              <span>{{ jumper.firstName }} {{ jumper.lastName }}</span><br>
              <span>{{
                getDate(jumper.dateOfBirth) != null
                  ? $d(getDate(jumper.dateOfBirth), "dateYearMonthDayShort")
                  : ''
              }}</span>
            </li>
          </ul>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col
      v-if="isAdminOrModerator"
      :cols="12"
      :lg="4"
      :md="4"
      :sm="6"
    >
      <v-card>
        <v-card-title>{{ $t("notes") }}</v-card-title>
        <v-card-text>
          {{ appointment.note }}
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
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
});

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
