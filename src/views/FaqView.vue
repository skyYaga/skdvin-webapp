<template>
  <v-container>
    <v-row>
      <v-col>
        <h1>{{ $t("faq.faq") }}</h1>
      </v-col>
    </v-row><v-row>
      <v-col>
        <v-expansion-panels>
          <v-expansion-panel
            v-for="pair in faq"
            :key="pair.id"
          >
            <v-expansion-panel-title>
              {{
                pair.question
              }}
            </v-expansion-panel-title><v-expansion-panel-text>
              {{
                pair.answer
              }}
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed } from "vue";
import { useSettingsStore } from "@/stores/settings";

const settingsStore = useSettingsStore();
const faq = computed(() => settingsStore.faqGetter);
</script>
