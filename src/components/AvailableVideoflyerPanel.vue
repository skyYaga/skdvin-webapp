<template>
  <div>
    <v-card>
      <v-card-title tag="h2" class="text-title-large">
        {{ $t("videoflyer.available") }}
      </v-card-title>
      <v-table v-scroll-region="$t('videoflyer.available')">
        <thead>
          <tr>
            <th scope="col">
              {{ $t("name") }}
            </th>
            <th v-if="showPicAndVid" scope="col">
              {{ $t("picAndVid.picAndVid") }}
            </th>
            <th scope="col">
              {{ $t("allDay") }}
            </th>
            <th scope="col">
              {{ $t("from") }}
            </th>
            <th scope="col">
              {{ $t("to") }}
            </th>
            <th scope="col">
              {{ $t("note") }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="videoflyer in videoflyers" :key="videoflyer.flyer.id">
            <td>
              {{ videoflyer.flyer.firstName }} {{ videoflyer.flyer.lastName }}
            </td>
            <td v-if="showPicAndVid">
              <v-checkbox
                v-model="videoflyer.flyer.picAndVid"
                disabled
                hide-details
                density="compact"
              />
            </td>
            <td>
              <v-checkbox
                v-model="videoflyer.allday"
                disabled
                hide-details
                density="compact"
              />
            </td>
            <td>{{ videoflyer.from }}</td>
            <td>{{ videoflyer.to }}</td>
            <td>
              <v-tooltip v-if="videoflyer.note" location="bottom">
                <template #activator="{ props }">
                  <v-icon color="primary" v-bind="props"> mdi-note </v-icon>
                </template>
                <span>{{ videoflyer.note }}</span>
              </v-tooltip>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </div>
</template>

<script setup>
import { vScrollRegion } from "@/directives/scrollRegion";
defineProps({
  videoflyers: {
    type: Array,
    default: () => [],
  },
  // The read-only overview has no picAndVid flag for video flyers.
  showPicAndVid: {
    type: Boolean,
    default: true,
  },
});
</script>
