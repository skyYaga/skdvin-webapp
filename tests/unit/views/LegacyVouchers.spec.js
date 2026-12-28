import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockLegacyVouchersStore,
} from "../helpers";
import LegacyVouchers from "@/views/LegacyVouchers.vue";

vi.mock("@/shared/legacy-voucher-service", () => ({
  legacyVoucherService: {
    getLegacyVoucher: vi
      .fn()
      .mockResolvedValue({ success: true, payload: null }),
    redeemLegacyVoucher: vi
      .fn()
      .mockResolvedValue({ success: true, payload: null }),
  },
}));

describe("LegacyVouchers.vue", () => {
  it("shows authorized content after mount", async () => {
    const wrapper = await mountComponent(LegacyVouchers, {
      auth: mockAdmin(),
      stores: { "legacy-vouchers": createMockLegacyVouchersStore() },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("voucher.legacy-vouchers");
  });

  it("shows search field for voucher number", async () => {
    const wrapper = await mountComponent(LegacyVouchers, {
      auth: mockAdmin(),
      stores: { "legacy-vouchers": createMockLegacyVouchersStore() },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("voucher.number");
  });

  it("voucherData starts as null", async () => {
    const wrapper = await mountComponent(LegacyVouchers, {
      auth: mockAdmin(),
      stores: { "legacy-vouchers": createMockLegacyVouchersStore() },
    });
    expect(wrapper.vm.voucherData).toBeNull();
  });

  it("does not show voucher details when voucherData is null", async () => {
    const wrapper = await mountComponent(LegacyVouchers, {
      auth: mockAdmin(),
      stores: { "legacy-vouchers": createMockLegacyVouchersStore() },
    });
    await flushPromises();
    expect(wrapper.html()).not.toContain("voucher.details");
  });

  it("expiredYears returns 0 when voucherData is null", async () => {
    const wrapper = await mountComponent(LegacyVouchers, {
      auth: mockAdmin(),
      stores: { "legacy-vouchers": createMockLegacyVouchersStore() },
    });
    expect(wrapper.vm.expiredYears).toBe(0);
  });
});
