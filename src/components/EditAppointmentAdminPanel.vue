<template>
  <div>
    <v-form ref="form" v-model="valid" :lazy-validation="false">
      <div class="mb-5">
        {{ $t("slot.availableAt", { date: getDate(), time: getTime() }) }}:
        <ul>
          <li>
            {{ $t("tandem.tandems") }}: <br /><strong>{{
              getTandemAvailable
            }}</strong>
            {{ $t("additionalBookable") }} <br />({{ $t("totalSlots") }}:
            {{ maxBookableSlots.tandem }})
          </li>
          <li>
            {{ $t("picOrVid.picOrVid") }}: <br /><strong>{{
              getPicOrVidAvailable
            }}</strong>
            {{ $t("additionalBookable") }} <br />({{ $t("totalSlots") }}:
            {{ maxBookableSlots.picOrVid }})
          </li>
          <li>
            {{ $t("picAndVid.picAndVid") }}: <br /><strong>{{
              getPicAndVidAvailable
            }}</strong>
            {{ $t("additionalBookable") }} <br />({{ $t("totalSlots") }}:
            {{ maxBookableSlots.picAndVid }})
          </li>
          <li>
            {{ $t("handcam.handcam") }}: <br /><strong>{{
              getHandcamAvailable
            }}</strong>
            {{ $t("additionalBookable") }} <br />({{ $t("totalSlots") }}:
            {{ maxBookableSlots.handcam }})
          </li>
        </ul>
      </div>
      <SlotSelectionForm
        :appointment="appointment"
        :max-bookable-slots="maxBookableSlots"
        @update-appointment="updateAppointment"
      />
    </v-form>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { DateTime } from "luxon";
import SlotSelectionForm from "./SlotSelectionForm.vue";

const props = defineProps({
  appointment: {
    type: Object,
    default: () => ({
      tandem: 0,
      picOrVid: 0,
      picAndVid: 0,
      handcam: 0,
    }),
  },
  slots: {
    type: Object,
    default: () => ({}),
  },
  update: { type: Boolean, default: () => false },
});

const emit = defineEmits(["update-appointment"]);

const valid = ref(true);
const maxBookableSlots = ref({});
const form = ref(null);

const getTandemAvailable = computed(() => props.slots?.tandemAvailable);
const getPicOrVidAvailable = computed(() => props.slots?.picOrVidAvailable);
const getPicAndVidAvailable = computed(() => props.slots?.picAndVidAvailable);
const getHandcamAvailable = computed(() => props.slots?.handcamAvailable);

watch(
  () => props.appointment,
  () => {
    validate();
  },
  { deep: true },
);

watch(
  () => props.slots,
  () => {
    calculateMaxBookableSlots();
  },
);

async function validate() {
  if (!form.value) return true;
  const { valid } = await form.value.validate();
  return valid;
}

function getDate() {
  return DateTime.fromISO(props.appointment.date).toFormat("dd.MM.yyyy");
}

function getTime() {
  return DateTime.fromISO(props.appointment.date).toFormat("HH:mm");
}

function calculateMaxBookableSlots() {
  maxBookableSlots.value = {
    tandem: props.slots?.tandemAvailable + props.appointment.tandem,
    picOrVid: props.slots?.picOrVidAvailable + props.appointment.picOrVid,
    picAndVid: props.slots?.picAndVidAvailable + props.appointment.picAndVid,
    handcam: props.slots?.handcamAvailable + props.appointment.handcam,
  };
}

function updateAppointment(updatedAppointment) {
  emit("update-appointment", updatedAppointment);
}

defineExpose({
  validate,
});
</script>
