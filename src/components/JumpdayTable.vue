<template>
  <div v-if="jumpday.jumping" fluid>
    <v-row>
      <v-col v-for="slot in jumpday.slots" :key="slot.time" :lg="4" :md="6">
        <v-card>
          <v-card-title>{{ slot.time }}</v-card-title>

          <v-table>
            <template #default>
              <thead>
                <tr>
                  <th scope="col" class="text-left" />
                  <th scope="col" class="text-left" style="width: 110px">
                    {{ $t("slot.slots") }}
                  </th>
                  <th scope="col" class="text-left">
                    {{ $t("booked") }}
                  </th>
                  <th scope="col" class="text-left">
                    {{ $t("free") }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{{ $t("tandem.tandems") }}</td>
                  <td>
                    <v-select
                      v-model="slot.tandemTotal"
                      :aria-label="`${slot.time}: ${$t('tandem.tandems')} – ${$t('slot.slots')}`"
                      :items="calculateItems(slot.tandemBooked)"
                      :rules="[lessVideoThanTandemRule(slot)]"
                    />
                  </td>
                  <td>{{ slot.tandemBooked }}</td>
                  <td>{{ slot.tandemAvailable }}</td>
                </tr>
                <tr>
                  <td>{{ $t("picOrVid.picOrVid") }}</td>
                  <td>
                    <v-select
                      v-model="slot.picOrVidTotal"
                      :aria-label="`${slot.time}: ${$t('picOrVid.picOrVid')} – ${$t('slot.slots')}`"
                      :items="calculateItemsZero(slot.picOrVidBooked)"
                      :rules="[
                        lessVideoThanTandemRule(slot),
                        lessPicAndVidThanPicOrVidRule(slot),
                      ]"
                    />
                  </td>
                  <td>{{ slot.picOrVidBooked }}</td>
                  <td>{{ slot.picOrVidAvailable }}</td>
                </tr>
                <tr>
                  <td>{{ $t("picAndVid.picAndVid") }}</td>
                  <td>
                    <v-select
                      v-model="slot.picAndVidTotal"
                      :aria-label="`${slot.time}: ${$t('picAndVid.picAndVid')} – ${$t('slot.slots')}`"
                      :items="calculateItemsZero(slot.picAndVidBooked)"
                      :rules="[
                        lessVideoThanTandemRule(slot),
                        lessPicAndVidThanPicOrVidRule(slot),
                      ]"
                    />
                  </td>
                  <td>{{ slot.picAndVidBooked }}</td>
                  <td>{{ slot.picAndVidAvailable }}</td>
                </tr>
                <tr>
                  <td>{{ $t("handcam.handcam") }}</td>
                  <td>
                    <v-select
                      v-model="slot.handcamTotal"
                      :aria-label="`${slot.time}: ${$t('handcam.handcam')} – ${$t('slot.slots')}`"
                      :items="calculateItemsZero(slot.handcamBooked)"
                      :rules="[lessVideoThanTandemRule(slot)]"
                    />
                  </td>
                  <td>{{ slot.handcamBooked }}</td>
                  <td>{{ slot.handcamAvailable }}</td>
                </tr>
              </tbody>
            </template>
          </v-table>
          <v-card-actions>
            <v-spacer /><v-btn
              v-if="
                typeof slot.tandemBooked !== 'undefined' &&
                slot.tandemBooked === 0
              "
              icon="mdi-trash-can"
              variant="text"
              :aria-label="$t('a11y.deleteSlot', { time: slot.time })"
              @click="deleteSlot(slot)"
            />
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { useNotify } from "@/composables/useNotify";

const props = defineProps({
  jumpday: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(["update-jumpday"]);

const { t } = useI18n();
const notify = useNotify();

function calculateItems(minCount) {
  if (typeof minCount !== "undefined") {
    return [...Array(11).keys()].filter((key) => key > 0 && key >= minCount);
  }
  return [...Array(11).keys()].filter((key) => key > 0);
}

function calculateItemsZero(minCount) {
  if (typeof minCount !== "undefined") {
    return [...Array(11).keys()].filter((key) => key >= minCount);
  }
  return [...Array(11).keys()];
}

// Removing a slot only changes the unsaved jumpday ("Update" saves it), so
// instead of a confirmation dialog offer an undo and say how to save.
function deleteSlot(slot) {
  const before = JSON.parse(JSON.stringify(props.jumpday));
  const tmpJumpday = JSON.parse(JSON.stringify(props.jumpday));
  tmpJumpday.slots = tmpJumpday.slots.filter((s) => s.time !== slot.time);
  emit("update-jumpday", tmpJumpday);
  notify.info(t("slotRemoved", { time: slot.time }), {
    action: { label: t("undo"), handler: () => emit("update-jumpday", before) },
  });
}

function lessVideoThanTandemRule(slot) {
  if (
    slot.tandemTotal < slot.picOrVidTotal ||
    slot.tandemTotal < slot.picAndVidTotal ||
    slot.tandemTotal < slot.handcamTotal
  ) {
    return t("rules.moreVideoThanTandemSlots");
  }
  return true;
}

function lessPicAndVidThanPicOrVidRule(slot) {
  if (slot.picOrVidTotal < slot.picAndVidTotal) {
    return t("rules.morePicAndVidThanPicOrVidSlots");
  }
  return true;
}
</script>
