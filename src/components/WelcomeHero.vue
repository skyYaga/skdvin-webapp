<template>
  <section
    class="welcome-hero"
    :style="{ backgroundImage: `url(${backgroundImage})` }"
    aria-labelledby="welcome-title"
  >
    <v-container class="welcome-hero__content">
      <v-row>
        <v-col
          cols="12"
          md="8"
          lg="6"
        >
          <h1
            id="welcome-title"
            class="text-h4 font-weight-medium mb-3"
          >
            {{ $t("welcome.title", { name: dropzone.name }) }}
          </h1>
          <p class="text-body-1">
            <i18n-t keypath="welcome.message">
              <template #mail>
                <a :href="'mailto:' + dropzone.email">{{ dropzone.email }}</a>
              </template>
              <template #faq>
                <router-link :to="{ name: 'faq' }">
                  {{ $t("faq.faq") }}
                </router-link>
              </template>
              <template #br>
                <br>
              </template>
              <template #tel>
                <a :href="'tel:' + telHref(dropzone.mobile)">{{ dropzone.mobile }}</a>
              </template>
            </i18n-t>
          </p>
        </v-col>
      </v-row>
    </v-container>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { useSettingsStore } from "@/stores/settings";
import backgroundImage from "../assets/tandem-background.jpeg";

const settingsStore = useSettingsStore();

const dropzone = computed(() => ({
  name: "",
  email: "",
  mobile: "",
  ...(settingsStore.commonSettings?.dropzone ?? {}),
}));

// "0170 456789" -> "0170456789"; keeps a leading + for international numbers
function telHref(number) {
  return String(number ?? "").replace(/[^\d+]/g, "");
}

defineExpose({ telHref });
</script>

<style scoped>
.welcome-hero {
  position: relative;
  background-size: cover;
  background-position: center 30%;
  color: #fff;
}

/* dark overlay keeps the white text above 7:1 on any part of the photo */
.welcome-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.62) 60%, rgba(0, 0, 0, 0.45) 100%);
}

.welcome-hero__content {
  position: relative;
  padding-top: 40px;
  padding-bottom: 40px;
}

.welcome-hero a {
  color: #fff !important;
  text-decoration: underline;
}

@media (max-width: 599px) {
  .welcome-hero::before {
    background: rgba(0, 0, 0, 0.7);
  }

  .welcome-hero__content {
    padding-top: 24px;
    padding-bottom: 24px;
  }
}
</style>
