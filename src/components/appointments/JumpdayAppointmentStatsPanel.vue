<template>
  <div>
    <v-card>
      <!-- <v-card class="d-inline-block mx-auto"> -->
      <v-card-title>{{ $t("statistics.header") }}</v-card-title>
      <v-container>
        <v-card-text>
          <v-row>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("tandems.booked") }}</h5>
                <h2>{{ tandemsBooked }}</h2>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("picOrVid.booked") }}</h5>
                <h2>{{ picOrVidBooked }}</h2>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("picAndVid.booked") }}</h5>
                <h2>{{ picAndVidBooked }}</h2>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("handcam.booked") }}</h5>
                <h2>{{ handcamBooked }}</h2>
              </div>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("tandems.available") }}</h5>
                <h2>{{ tandemsAvailable }}</h2>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("picOrVid.available") }}</h5>
                <h2>{{ picOrVidAvailable }}</h2>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("picAndVid.available") }}</h5>
                <h2>{{ picAndVidAvailable }}</h2>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <h5>{{ $t("handcam.available") }}</h5>
                <h2>{{ handcamAvailable }}</h2>
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </v-container>
    </v-card>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  jumpday: {
    type: Object,
    default: () => ({ slots: [] }),
  },
});

const tandemsBooked = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.tandemBooked));
  return sum;
});

const picOrVidBooked = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.picOrVidBooked));
  return sum;
});

const picAndVidBooked = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.picAndVidBooked));
  return sum;
});

const handcamBooked = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.handcamBooked));
  return sum;
});

const tandemsAvailable = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.tandemAvailable));
  return sum;
});

const picOrVidAvailable = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.picOrVidAvailable));
  return sum;
});

const picAndVidAvailable = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.picAndVidAvailable));
  return sum;
});

const handcamAvailable = computed(() => {
  let sum = 0;
  props.jumpday.slots.forEach((j) => (sum += j.handcamAvailable));
  return sum;
});
</script>
