import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import AvailableSlotsPanel from "@/components/AvailableSlotsPanel.vue";

const futureDate = "2030-06-15";

describe("AvailableSlotsPanel.vue", () => {
  it("shows no-slots alert when slots is empty", async () => {
    const wrapper = await mountComponent(AvailableSlotsPanel, {
      props: { slots: [] },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("slot.noFreeFound");
  });

  it("does not show alert when slots are provided", async () => {
    const slots = [{ date: futureDate, times: ["10:00", "11:00"] }];
    const wrapper = await mountComponent(AvailableSlotsPanel, {
      props: { slots },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).not.toContain("slot.noFreeFound");
  });

  it("getMonthsForSlots returns unique months", async () => {
    const slots = [
      { date: `${futureDate}`, times: ["10:00"] },
      { date: "2030-06-20", times: ["11:00"] },
      { date: "2030-07-05", times: ["12:00"] },
    ];
    const wrapper = await mountComponent(AvailableSlotsPanel, {
      props: { slots },
      auth: mockAdmin(),
    });
    const months = wrapper.vm.getMonthsForSlots;
    expect(months).toContain("2030-06");
    expect(months).toContain("2030-07");
    expect(months.length).toBe(2);
  });

  it("emits on-slot-selected when selectSlot is called", async () => {
    const slots = [{ date: futureDate, times: ["10:00"] }];
    const wrapper = await mountComponent(AvailableSlotsPanel, {
      props: { slots },
      auth: mockAdmin(),
    });
    wrapper.vm.selectSlot(futureDate, "10:00");
    expect(wrapper.emitted("on-slot-selected")).toBeTruthy();
    const [date, time] = wrapper.emitted("on-slot-selected")[0];
    expect(date).toBe(futureDate);
    expect(time).toBe("10:00");
  });

  it("slotsInMonth returns only slots for the given month", async () => {
    const slots = [
      { date: "2030-06-15", times: ["10:00"] },
      { date: "2030-07-05", times: ["12:00"] },
    ];
    const wrapper = await mountComponent(AvailableSlotsPanel, {
      props: { slots },
      auth: mockAdmin(),
    });
    const junSlots = wrapper.vm.slotsInMonth("2030-06");
    expect(junSlots.length).toBe(1);
    expect(junSlots[0].date).toBe("2030-06-15");
  });

  it("hides past days but keeps today", async () => {
    const iso = (d) => d.toISOString().substring(0, 10);
    const today = new Date();
    const yesterday = new Date(Date.now() - 86400000);
    const slots = [
      { date: iso(yesterday), times: ["10:00"] },
      { date: iso(today), times: ["12:00"] },
      { date: futureDate, times: ["10:00"] },
    ];
    const wrapper = await mountComponent(AvailableSlotsPanel, {
      props: { slots },
    });
    const months = wrapper.vm.getMonthsForSlots;
    const shown = months
      .flatMap((m) => wrapper.vm.slotsInMonth(m))
      .map((s) => s.date);
    expect(shown).toEqual([iso(today), futureDate]);
  });
});
