<template>
  <v-container
    fluid
    :style="{
      background: `center top no-repeat fixed url(${backgroundImage})`,
      backgroundSize: 'cover',
      height: '100%',
    }"
  >
    <HomepageHint />
    <BookAppointment />
  </v-container>
</template>

<script setup>
import BookAppointment from "../components/BookAppointment.vue";
import HomepageHint from "../components/HomepageHint.vue";
import backgroundImage from "../assets/tandem-background.jpeg";
</script>
