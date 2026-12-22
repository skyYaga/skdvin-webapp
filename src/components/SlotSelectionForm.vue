<template>
  <v-form>
    <v-select
      :model-value="appointment.tandem"
      :items="items"
      :rules="[
        (v) => !!v || $t('rules.atLeast1Tandem'),
        availableSlotsRule,
        moreTandemThanVideoRule,
      ]"
      :label="$t('tandem.tandems')"
      type="number"
      required
      @update:model-value="updateAppointment('tandem', $event)"
    ></v-select>
    <v-select
      :model-value="appointment.picOrVid"
      :items="itemsZero"
      :rules="[availableSlotsRule, moreTandemThanVideoRule]"
      :label="$t('picOrVid.picOrVid')"
      type="number"
      required
      @update:model-value="updateAppointment('picOrVid', $event)"
    ></v-select>
    <v-select
      :model-value="appointment.picAndVid"
      :items="itemsZero"
      :rules="[availableSlotsRule, moreTandemThanVideoRule]"
      :label="$t('picAndVid.picAndVid')"
      required
      @update:model-value="updateAppointment('picAndVid', $event)"
    ></v-select>
    <v-select
      :model-value="appointment.handcam"
      :items="itemsZero"
      :rules="[availableSlotsRule, moreTandemThanVideoRule]"
      :label="$t('handcam.handcam')"
      required
      @update:model-value="updateAppointment('handcam', $event)"
    ></v-select>
  </v-form>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  appointment: {
    type: Object,
    default: function () {
      return {};
    },
  },
  maxBookableSlots: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(["update-appointment"]);

const { t } = useI18n();

const items = [1, 2, 3, 4, 5];
const itemsZero = [0, 1, 2, 3, 4, 5];

const availableSlotsRule = computed(() => {
  if (props.update) {
    return (
      (props.appointment.tandem <= props.maxBookableSlots.tandem &&
        props.appointment.picOrVid <= props.maxBookableSlots.picOrVid &&
        props.appointment.picAndVid <= props.maxBookableSlots.picOrVid &&
        props.appointment.handcam <= props.maxBookableSlots.picOrVid) ||
      t("rules.notEnoughFreeSlots")
    );
  }
  return true;
});

function moreTandemThanVideoRule(v) {
  if (v > props.appointment.tandem) {
    return t("rules.moreVideoThanTandemBookings");
  }
  if (
    props.appointment.picOrVid +
      props.appointment.picAndVid +
      props.appointment.handcam >
    props.appointment.tandem
  ) {
    return t("rules.moreVideoThanTandemBookings");
  }
  return true;
}

function updateAppointment(field, value) {
  let tmpAppointment = JSON.parse(JSON.stringify(props.appointment));
  tmpAppointment[field] = value;
  emit("update-appointment", tmpAppointment);
}
</script>
