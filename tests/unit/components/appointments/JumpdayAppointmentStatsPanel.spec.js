import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../../helpers";
import JumpdayAppointmentStatsPanel from "@/components/appointments/JumpdayAppointmentStatsPanel.vue";

const createSlot = (overrides = {}) => ({
  tandemBooked: 2,
  tandemAvailable: 2,
  picOrVidBooked: 1,
  picOrVidAvailable: 1,
  picAndVidBooked: 0,
  picAndVidAvailable: 1,
  handcamBooked: 0,
  handcamAvailable: 1,
  ...overrides,
});

describe("JumpdayAppointmentStatsPanel.vue", () => {
  it("renders statistics heading", async () => {
    const wrapper = await mountComponent(JumpdayAppointmentStatsPanel, {
      props: { jumpday: { slots: [] } },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("statistics.header");
  });

  it("computes tandemsBooked by summing slots", async () => {
    const jumpday = {
      slots: [createSlot({ tandemBooked: 3 }), createSlot({ tandemBooked: 2 })],
    };
    const wrapper = await mountComponent(JumpdayAppointmentStatsPanel, {
      props: { jumpday },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.tandemsBooked).toBe(5);
  });

  it("computes tandemsAvailable by summing slots", async () => {
    const jumpday = {
      slots: [
        createSlot({ tandemAvailable: 2 }),
        createSlot({ tandemAvailable: 3 }),
      ],
    };
    const wrapper = await mountComponent(JumpdayAppointmentStatsPanel, {
      props: { jumpday },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.tandemsAvailable).toBe(5);
  });

  it("computes picOrVidBooked by summing slots", async () => {
    const jumpday = {
      slots: [
        createSlot({ picOrVidBooked: 1 }),
        createSlot({ picOrVidBooked: 2 }),
      ],
    };
    const wrapper = await mountComponent(JumpdayAppointmentStatsPanel, {
      props: { jumpday },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.picOrVidBooked).toBe(3);
  });

  it("returns zero for all when slots is empty", async () => {
    const wrapper = await mountComponent(JumpdayAppointmentStatsPanel, {
      props: { jumpday: { slots: [] } },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.tandemsBooked).toBe(0);
    expect(wrapper.vm.tandemsAvailable).toBe(0);
    expect(wrapper.vm.picOrVidBooked).toBe(0);
    expect(wrapper.vm.handcamBooked).toBe(0);
  });

  it("renders booked/available stats labels", async () => {
    const wrapper = await mountComponent(JumpdayAppointmentStatsPanel, {
      props: { jumpday: { slots: [] } },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("tandems.booked");
    expect(wrapper.html()).toContain("tandems.available");
  });
});
