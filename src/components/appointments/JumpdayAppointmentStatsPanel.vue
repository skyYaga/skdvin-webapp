<template>
  <div>
    <v-card>
      <v-card-title tag="h2" class="text-title-large">
        {{ $t("statistics.header") }}
      </v-card-title>
      <v-container>
        <v-card-text>
          <v-row>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("tandems.booked") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ tandemsBooked }}
                </p>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("picOrVid.booked") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ picOrVidBooked }}
                </p>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("picAndVid.booked") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ picAndVidBooked }}
                </p>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("handcam.booked") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ handcamBooked }}
                </p>
              </div>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("tandems.available") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ tandemsAvailable }}
                </p>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("picOrVid.available") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ picOrVidAvailable }}
                </p>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("picAndVid.available") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ picAndVidAvailable }}
                </p>
              </div>
            </v-col>
            <v-col>
              <div class="text-center">
                <p class="text-body-medium text-medium-emphasis">
                  {{ $t("handcam.available") }}
                </p>
                <p class="text-headline-small font-weight-medium">
                  {{ handcamAvailable }}
                </p>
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
