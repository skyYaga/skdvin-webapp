<template>
  <div>
    <v-card>
      <v-card-title>{{ $t("videoflyer.available") }}</v-card-title>
      <v-table>
        <thead>
          <tr>
            <th scope="col">
              {{ $t("name") }}
            </th>
            <th scope="col">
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
          <tr
            v-for="videoflyer in videoflyers"
            :key="videoflyer.flyer.id"
          >
            <td>
              {{ videoflyer.flyer.firstName }} {{ videoflyer.flyer.lastName }}
            </td>
            <td>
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
              <v-tooltip
                v-if="videoflyer.note"
                location="bottom"
              >
                <template #activator="{ props }">
                  <v-icon
                    color="primary"
                    v-bind="props"
                  >
                    mdi-note
                  </v-icon>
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
defineProps({
  videoflyers: {
    type: Array,
    default: () => [],
  },
});
</script>
