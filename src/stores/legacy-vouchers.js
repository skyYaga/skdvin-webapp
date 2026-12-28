import { defineStore } from "pinia";
import { legacyVoucherService } from "../shared/legacy-voucher-service";

export const useLegacyVouchersStore = defineStore("legacyVouchers", {
  actions: {
    async getLegacyVoucher(id, token) {
      return await legacyVoucherService.searchVoucher(id, token);
    },
    async redeemLegacyVoucher(id, token) {
      return await legacyVoucherService.redeemVoucher(id, token);
    },
  },
});
