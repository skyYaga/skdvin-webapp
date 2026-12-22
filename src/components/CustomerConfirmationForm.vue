<template>
  <div>
    <v-container>
      <v-row>
        <AppointmentDetailsPanel
          :appointment="appointment"
        ></AppointmentDetailsPanel
      ></v-row>
      <v-divider class="my-10"></v-divider>
      <v-form ref="form" v-model="valid">
        <v-row v-if="!isAdminOrModerator" class="mb-3"
          ><h2>{{ $t("jumpregulations.heading") }}</h2></v-row
        >
        <v-row v-if="!isAdminOrModerator">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <ul v-html="$t('jumpregulations.text')"></ul>
        </v-row>
        <v-row v-if="!isAdminOrModerator">
          <v-checkbox
            :rules="[(v) => !!v || $t('rules.acceptRegulations')]"
            :label="$t('jumpregulations.accept')"
          ></v-checkbox>
        </v-row>
        <v-row v-if="!isAdminOrModerator">
          <v-checkbox :rules="[(v) => !!v || $t('rules.privacyPolicy')]"
            ><template #label
              ><div>
                <i18n-t
                  keypath="privacyPolicy.accept"
                  tag="label"
                  for="privacyPolicy.privacyPolicy"
                >
                  <a
                    href="https://skdv.in/datenschutzerklaerung/"
                    target="_blank"
                    rel="noopener noreferrer"
                    @click.stop
                    >{{ $t("privacyPolicy.privacyPolicy") }}</a
                  >
                </i18n-t>
              </div></template
            ></v-checkbox
          >
        </v-row>
        <v-row
          ><v-btn
            class="mr-4 mt-3"
            :loading="loading"
            :disabled="loading"
            @click="back"
            >{{ $t("back") }}</v-btn
          ><v-spacer></v-spacer
          ><v-btn
            class="mr-4 mt-3"
            color="primary"
            :loading="loading"
            :disabled="loading"
            @click="saveAppointment"
            >{{ $t("book") }}</v-btn
          ></v-row
        >
      </v-form>
    </v-container>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";
import AppointmentDetailsPanel from "./AppointmentDetailsPanel.vue";
import { roleUtil } from "../shared/roles";

const props = defineProps({
  appointment: {
    type: Object,
    default: function () {
      return {};
    },
  },
});

const emit = defineEmits(["on-customer-confirmation-back"]);

const router = useRouter();
const auth = useAuth0();
const appointmentsStore = useAppointmentsStore();

const valid = ref(false);
const loading = ref(false);
const form = ref(null);

const isAdminOrModerator = computed(() => roleUtil.isAdminOrModerator(auth));

async function saveAppointment() {
  loading.value = true;
  const { valid } = await form.value.validate();
  if (valid) {
    let result;
    if (roleUtil.isAdminOrModerator(auth)) {
      result = await appointmentsStore.addAdminAppointment(
        props.appointment,
        await auth.getAccessTokenSilently()
      );
    } else {
      result = await appointmentsStore.addAppointment(props.appointment);
    }
    onAppointmentSaved(result);
  }
  loading.value = false;
}

function onAppointmentSaved(result) {
  let message = "";
  if (!result.success) {
    message = result.message;
  }

  router.push({
    name: "appointment-confirm",
    query: {
      message: message,
      noemail: roleUtil.isAdminOrModerator(auth),
    },
  });
}

function back() {
  emit("on-customer-confirmation-back", props.customer);
}
</script>
