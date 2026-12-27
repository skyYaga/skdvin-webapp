<template>
  <div>
    <WelcomeHero />
    <v-container class="pt-6">
      <HomepageHint />
      <BookAppointment />
    </v-container>
  </div>
</template>

<script setup>
import BookAppointment from "../components/BookAppointment.vue";
import HomepageHint from "../components/HomepageHint.vue";
import WelcomeHero from "../components/WelcomeHero.vue";
</script>
