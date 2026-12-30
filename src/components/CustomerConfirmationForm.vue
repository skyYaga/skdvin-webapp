<template>
  <div>
    <AppointmentDetailsPanel
      :appointment="appointment"
      editable
      @edit="(step) => emit('on-edit-step', step)"
    />
    <p v-if="priceListUrl" class="text-body-medium mt-3">
      {{ $t("pricelist.infos") }}
      <a :href="priceListUrl" target="_blank" rel="noopener noreferrer">{{
        $t("pricelist.pricelist")
      }}</a>
    </p>
    <v-form ref="form" v-model="valid" class="mt-6">
      <template v-if="!isAdminOrModerator">
        <h3 class="text-title-large mb-1">
          {{ $t("jumpregulations.heading") }}
        </h3>
        <p class="text-body-medium text-medium-emphasis mb-3">
          {{ $t("jumpregulations.intro") }}
        </p>
        <!-- trusted markup from our own locale files -->
        <!-- eslint-disable vue/no-v-html -->
        <ul
          class="jump-regulations text-body-medium"
          v-html="$t('jumpregulations.text')"
        />
        <!-- eslint-enable vue/no-v-html -->
        <v-checkbox
          :rules="[(v) => !!v || $t('rules.acceptRegulations')]"
          :label="$t('jumpregulations.accept')"
          hide-details="auto"
          class="mt-4"
        />
        <v-checkbox
          :rules="[(v) => !!v || $t('rules.privacyPolicy')]"
          hide-details="auto"
        >
          <template #label>
            <i18n-t keypath="privacyPolicy.accept" tag="span">
              <a
                href="https://skdv.in/datenschutzerklaerung/"
                target="_blank"
                rel="noopener noreferrer"
                @click.stop
                >{{ $t("privacyPolicy.privacyPolicy") }}</a
              >
            </i18n-t>
          </template>
        </v-checkbox>
        <v-alert
          type="info"
          icon="mdi-email-outline"
          density="compact"
          class="mt-4"
        >
          {{ $t("booking.emailHint") }}
        </v-alert>
      </template>
      <v-alert
        v-if="errorMessage !== null"
        type="error"
        class="mt-4"
        role="alert"
      >
        <div class="font-weight-bold">
          {{ $t("booking.failed") }}
        </div>
        <div v-if="errorMessage">
          {{ errorMessage }}
        </div>
        <div>{{ $t("booking.failedHint") }}</div>
      </v-alert>
      <div class="d-flex align-center ga-2 mt-6">
        <v-btn
          variant="text"
          prepend-icon="mdi-chevron-left"
          :disabled="loading"
          @click="back"
        >
          {{ $t("back") }}
        </v-btn>
        <v-spacer />
        <v-btn
          color="primary"
          size="large"
          :loading="loading"
          :disabled="loading"
          @click="saveAppointment"
        >
          {{ $t("book") }}
        </v-btn>
      </div>
    </v-form>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";
import AppointmentDetailsPanel from "./AppointmentDetailsPanel.vue";
import { roleUtil } from "../shared/roles";
import { isHttpUrl } from "../shared/rules";
import { useSettingsStore } from "@/stores/settings";

const props = defineProps({
  appointment: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(["on-customer-confirmation-back", "on-edit-step"]);

const router = useRouter();
const auth = useAuth0();
const appointmentsStore = useAppointmentsStore();

const valid = ref(false);
const loading = ref(false);
// null: no error; "" or a text: the last booking attempt failed
const errorMessage = ref(null);
const settingsStore = useSettingsStore();
const priceListUrl = computed(
  () => settingsStore.commonSettings?.dropzone?.priceListUrl || "",
);
// Optional dropzone "thank you" page that replaces the in-app confirmation
// page for customers (admin bookings send no email, so they stay in the app).
const bookingSuccessUrl = computed(
  () => settingsStore.commonSettings?.dropzone?.bookingSuccessUrl || "",
);
const form = ref(null);

const isAdminOrModerator = computed(() => roleUtil.isAdminOrModerator(auth));

async function saveAppointment() {
  loading.value = true;
  errorMessage.value = null;
  const { valid } = await form.value.validate();
  if (valid) {
    let result;
    if (roleUtil.isAdminOrModerator(auth)) {
      result = await appointmentsStore.addAdminAppointment(
        props.appointment,
        await auth.getAccessTokenSilently(),
      );
    } else {
      result = await appointmentsStore.addAppointment(props.appointment);
    }
    if (onAppointmentSaved(result)) {
      // Keep the button busy until the browser has left the page, so the
      // booking can't be sent twice.
      return;
    }
  }
  loading.value = false;
}

// Returns true when the browser is leaving for the dropzone's own page.
function onAppointmentSaved(result) {
  if (!result.success) {
    // Stay on the review step with everything entered, so the customer can
    // pick another date or retry instead of starting over.
    errorMessage.value =
      typeof result.message === "string" ? result.message : "";
    return false;
  }
  if (!isAdminOrModerator.value && isHttpUrl(bookingSuccessUrl.value)) {
    window.location.assign(bookingSuccessUrl.value.trim());
    return true;
  }
  router.push({
    name: "appointment-confirm",
    query: {
      noemail: roleUtil.isAdminOrModerator(auth),
    },
  });
  return false;
}

function back() {
  emit("on-customer-confirmation-back");
}
</script>

<style scoped>
/* v-html content: give the regulations (and the nested limits) their bullets back */
.jump-regulations,
.jump-regulations :deep(ul) {
  padding-left: 1.5rem;
}

.jump-regulations :deep(li) {
  margin-bottom: 4px;
}
</style>
