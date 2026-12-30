<template>
  <section
    class="welcome-hero"
    :style="heroImages"
    aria-labelledby="welcome-title"
  >
    <v-container class="welcome-hero__content">
      <v-row>
        <v-col cols="12" md="8" lg="6">
          <h1
            id="welcome-title"
            class="text-headline-large font-weight-medium mb-3"
          >
            {{ $t("welcome.title", { name: dropzone.name }) }}
          </h1>
          <p class="text-body-large">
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
                <br />
              </template>
              <template #tel>
                <a :href="'tel:' + telHref(dropzone.mobile)">{{
                  dropzone.mobile
                }}</a>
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
import avif1920 from "../assets/tandem-background-1920.avif";
import webp1920 from "../assets/tandem-background-1920.webp";
import jpeg1920 from "../assets/tandem-background-1920.jpeg";
import avif960 from "../assets/tandem-background-960.avif";
import webp960 from "../assets/tandem-background-960.webp";
import jpeg960 from "../assets/tandem-background-960.jpeg";

const settingsStore = useSettingsStore();

const dropzone = computed(() => ({
  name: "",
  email: "",
  mobile: "",
  ...settingsStore.commonSettings?.dropzone,
}));

// The CSS picks AVIF, then WebP, then JPEG (image-set), and the 960 px
// variants on narrow screens: 16 kB instead of 200 kB on a phone.
const heroImages = {
  "--hero-avif-lg": `url(${avif1920})`,
  "--hero-webp-lg": `url(${webp1920})`,
  "--hero-jpeg-lg": `url(${jpeg1920})`,
  "--hero-avif-sm": `url(${avif960})`,
  "--hero-webp-sm": `url(${webp960})`,
  "--hero-jpeg-sm": `url(${jpeg960})`,
};

// "0170 456789" -> "0170456789"; keeps a leading + for international numbers
function telHref(number) {
  return String(number ?? "").replace(/[^\d+]/g, "");
}

defineExpose({ telHref, heroImages });
</script>

<style scoped>
.welcome-hero {
  position: relative;
  background-image: var(--hero-jpeg-lg);
  background-image: image-set(
    var(--hero-avif-lg) type("image/avif"),
    var(--hero-webp-lg) type("image/webp"),
    var(--hero-jpeg-lg) type("image/jpeg")
  );
  background-size: cover;
  background-position: center 30%;
  color: #fff;
}

/* dark overlay keeps the white text above 7:1 on any part of the photo */
.welcome-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.78) 0%,
    rgba(0, 0, 0, 0.62) 60%,
    rgba(0, 0, 0, 0.45) 100%
  );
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

@media (max-width: 959px) {
  .welcome-hero {
    background-image: var(--hero-jpeg-sm);
    background-image: image-set(
      var(--hero-avif-sm) type("image/avif"),
      var(--hero-webp-sm) type("image/webp"),
      var(--hero-jpeg-sm) type("image/jpeg")
    );
  }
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
