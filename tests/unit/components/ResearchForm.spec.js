import { describe, it, expect, vi } from "vitest";
import {
  mountComponent,
  mockAdmin,
  createMockAppointmentsStore,
} from "../helpers";
import ResearchForm from "@/components/ResearchForm.vue";

describe("ResearchForm.vue", () => {
  it("renders tandem count select", async () => {
    const wrapper = await mountComponent(ResearchForm, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.html()).toContain("tandem.count");
  });

  it("renders search button", async () => {
    const wrapper = await mountComponent(ResearchForm, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.html()).toContain("search");
  });

  it("tandemCount defaults to 1", async () => {
    const wrapper = await mountComponent(ResearchForm, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.vm.tandemCount).toBe(1);
  });

  it("loading starts as false", async () => {
    const wrapper = await mountComponent(ResearchForm, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.vm.loading).toBe(false);
  });
});
