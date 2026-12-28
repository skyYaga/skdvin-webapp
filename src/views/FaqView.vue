<template>
  <v-container>
    <PageHeader :title="$t('faq.faq')" /><v-row>
      <v-col>
        <v-expansion-panels>
          <v-expansion-panel v-for="pair in faq" :key="pair.id">
            <v-expansion-panel-title>
              {{
                pair.question
              }} </v-expansion-panel-title><v-expansion-panel-text>
              {{ pair.answer }}
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import PageHeader from "@/components/PageHeader.vue";
import { computed } from "vue";
import { useSettingsStore } from "@/stores/settings";

const settingsStore = useSettingsStore();
const faq = computed(() => settingsStore.faqGetter);
</script>
