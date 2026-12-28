<template>
  <v-container fluid>
    <div v-if="authorized">
      <PageHeader :title="$t('voucher.legacy-vouchers')" />
      <v-row>
        <v-col :cols="12" :lg="4" :md="4" :sm="12">
          <v-card>
            <v-card-text>
              <v-text-field
                v-model="voucherId"
                :label="$t('voucher.number')"
                @keydown="searchOnEnterKey"
              /><v-btn
                :loading="loading"
                :disabled="loading"
                @click="searchLegacyVoucher"
              >
                {{ $t("search") }}
              </v-btn>
            </v-card-text>
          </v-card> </v-col
        ><v-col v-if="voucherData != null" :cols="12" :lg="8" :md="8" :sm="12">
          <v-card>
            <v-card-title>{{ $t("voucher.details") }}</v-card-title>
            <v-card-text>
              <div class="px-3 pb-3">
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.number") }}: </span
                  ><span>{{ voucherData.id }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("voucher.id") }}: </span
                  ><span>{{ voucherData.voucherId }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.paid") }}:
                  </span>
                  <v-icon v-if="voucherData.paid"> mdi-check-bold </v-icon>
                  <v-icon v-if="!voucherData.paid" color="error">
                    mdi-close-box
                  </v-icon>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.redeemed") }}:
                  </span>
                  <v-icon v-if="voucherData.redeemed"> mdi-check-bold </v-icon>
                  <v-icon v-if="!voucherData.redeemed"> mdi-close-box </v-icon>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.redeemDate") }}: </span
                  ><span>{{ voucherData.redeemDate }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.validUntil") }}: </span
                  ><span>{{ voucherData.validUntil }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.productDescription") }}: </span
                  ><span>{{ voucherData.productDescription }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.value") }}: </span
                  ><span>{{ voucherData.value }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("voucher.tax") }}: </span
                  ><span>{{ voucherData.tax }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.paymentProvider") }}: </span
                  ><span>{{ voucherData.paymentProvider }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.transactionId") }}: </span
                  ><span>{{ voucherData.transactionId }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.buyDate") }}: </span
                  ><span>{{ voucherData.buyDate }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold"
                    >{{ $t("voucher.salutation") }}: </span
                  ><span>{{ voucherData.salutation }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("firstName") }}: </span
                  ><span>{{ voucherData.firstName }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("lastName") }}: </span
                  ><span>{{ voucherData.lastName }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("street") }}: </span
                  ><span>{{ voucherData.street }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("zip") }}: </span
                  ><span>{{ voucherData.zipCode }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("city") }}: </span
                  ><span>{{ voucherData.city }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("phone") }}: </span
                  ><span>{{ voucherData.phone }}</span>
                </v-row>
                <v-row>
                  <span class="font-weight-bold">{{ $t("email.email") }}: </span
                  ><span>{{ voucherData.email }}</span>
                </v-row>
                <v-row>
                  <v-alert
                    v-if="
                      !voucherData.redeemed &&
                      voucherData.paid &&
                      expiredYears > 0
                    "
                    type="warning"
                  >
                    {{
                      $t("voucher.back-payment", {
                        years: expiredYears,
                        backPayment: backPayment,
                      })
                    }}
                  </v-alert>
                </v-row>
                <v-row>
                  <v-btn
                    v-if="!voucherData.redeemed && voucherData.paid"
                    :loading="loading"
                    :disabled="loading"
                    color="primary"
                    @click="redeemVoucher"
                  >
                    {{ $t("voucher.redeem") }}
                  </v-btn>
                </v-row>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>
    <div v-if="!loading && !authorized">
      <v-row>
        <v-alert type="error">
          {{ message }}
        </v-alert>
      </v-row>
    </div>
  </v-container>
</template>

<script setup>
import PageHeader from "@/components/PageHeader.vue";
import { useNotify } from "@/composables/useNotify";
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useLegacyVouchersStore } from "@/stores/legacy-vouchers";
import { DateTime } from "luxon";

const notify = useNotify();
const { t } = useI18n();
const auth = useAuth0();
const legacyVouchersStore = useLegacyVouchersStore();

const loading = ref(false);
const authorized = ref(false);
const message = ref("");
const voucherId = ref(null);
const voucherData = ref(null);

const expiredYears = computed(() => {
  if (voucherData.value !== null) {
    let validUntilDateTime = DateTime.fromFormat(
      voucherData.value.validUntil,
      "dd.MM.yyyy",
    );
    let diffInYears = DateTime.now()
      .diff(validUntilDateTime, "years")
      .toObject().years;
    if (diffInYears > 0) {
      return Math.ceil(diffInYears);
    }
  }
  return 0;
});

const backPayment = computed(() => {
  return expiredYears.value * 15;
});

async function searchLegacyVoucher() {
  loading.value = true;
  let result = await legacyVouchersStore.getLegacyVoucher(
    voucherId.value,
    await auth.getAccessTokenSilently(),
  );
  voucherData.value = result.payload;
  loading.value = false;
}

async function searchOnEnterKey(event) {
  if (event.key === "Enter") {
    await searchLegacyVoucher();
  }
}

async function redeemVoucher() {
  loading.value = true;
  let result = await legacyVouchersStore.redeemLegacyVoucher(
    voucherId.value,
    await auth.getAccessTokenSilently(),
  );
  voucherData.value = result.payload;

  if (result.success) {
    notify.success(t("voucher.redeem-successful"));
  } else {
    notify.error(t("voucher.redeem-error"));
  }
  loading.value = false;
}

onMounted(async () => {
  loading.value = true;
  loading.value = false;
  authorized.value = true;
});
</script>

<style lang="scss" scoped></style>
