import { describe, it, expect } from "vitest";
import {
  mountComponent,
  mockAdmin,
  createMockAppointmentsStore,
} from "../helpers";
import ResearchView from "@/views/ResearchView.vue";

describe("ResearchView.vue", () => {
  it("renders research heading", async () => {
    const wrapper = await mountComponent(ResearchView, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.html()).toContain("research.research");
  });

  it("renders ResearchForm component", async () => {
    const wrapper = await mountComponent(ResearchView, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.findComponent({ name: "ResearchForm" }).exists()).toBe(true);
  });

  it("renders ResearchTable component", async () => {
    const wrapper = await mountComponent(ResearchView, {
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore() },
    });
    expect(wrapper.findComponent({ name: "ResearchTable" }).exists()).toBe(
      true,
    );
  });
});
