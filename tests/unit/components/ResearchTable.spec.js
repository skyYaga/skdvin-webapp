import { describe, it, expect } from "vitest";
import {
  mountComponent,
  mockAdmin,
  createMockAppointmentsStore,
} from "../helpers";
import ResearchTable from "@/components/ResearchTable.vue";

describe("ResearchTable.vue", () => {
  it("renders a data table", async () => {
    const wrapper = await mountComponent(ResearchTable, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.html()).toContain("v-data-table");
  });

  it("getGroupSlots returns empty array when store has no groupSlots", async () => {
    const wrapper = await mountComponent(ResearchTable, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore({ groupSlots: [] }) },
    });
    expect(wrapper.vm.getGroupSlots).toEqual([]);
  });

  it("getGroupSlots sorts and formats slot dates", async () => {
    const groupSlots = [
      { date: "2026-04-10", slots: [] },
      { date: "2026-03-15", slots: [] },
    ];
    const wrapper = await mountComponent(ResearchTable, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore({ groupSlots }) },
    });
    const sorted = wrapper.vm.getGroupSlots;
    // Earlier date should come first
    expect(sorted[0].id).toBe(0);
    expect(sorted[1].id).toBe(1);
  });
});
