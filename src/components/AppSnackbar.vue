<template>
  <v-snackbar
    :model-value="state.show"
    :color="state.color"
    :timeout="state.timeout"
    location="bottom"
    min-height="68"
    @update:model-value="(v) => !v && notify.close()"
  >
    <span :role="state.color === 'error' ? 'alert' : 'status'">{{
      state.text
    }}</span>
    <template #actions>
      <v-btn v-if="state.action" variant="text" @click="notify.runAction()">
        {{ state.action.label }}
      </v-btn>
      <v-btn variant="text" @click="notify.close()">
        {{ $t("ok") }}
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script setup>
import { useNotify } from "@/composables/useNotify";

const notify = useNotify();
const state = notify.state;
</script>
