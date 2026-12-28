import { describe, it, expect } from "vitest";
import { mountComponent } from "../../helpers";
import { createMockAppointment } from "../../fixtures";
import AppointmentTable from "@/components/appointments/AppointmentTable.vue";

const appointments = [
  createMockAppointment({
    appointmentId: 2,
    date: "2099-06-01T11:30:00",
    state: "ACTIVE",
    note: "Gruppe",
  }),
  createMockAppointment({ appointmentId: 1, date: "2099-06-01T10:00:00" }),
];

describe("AppointmentTable.vue", () => {
  it("has one row per appointment with time and state", async () => {
    const wrapper = await mountComponent(AppointmentTable, {
      props: { appointments },
    });
    const rows = wrapper.vm.$.setupState.rows;
    expect(rows.map((r) => [r.appointmentId, r.time, r.state])).toEqual([
      [2, "11:30", "ACTIVE"],
      [1, "10:00", "CONFIRMED"],
    ]);
    expect(
      wrapper.findComponent({ name: "VDataTable" }).props("sortBy"),
    ).toEqual([{ key: "time", order: "asc" }]);
  });

  it("every column has a title (also the state buttons column)", async () => {
    const wrapper = await mountComponent(AppointmentTable, {
      props: { appointments },
    });
    const headers = wrapper
      .findComponent({ name: "VDataTable" })
      .props("headers");
    expect(headers.every((h) => h.title)).toBe(true);
    expect(headers.map((h) => h.key)).not.toContain("picAndVid");
  });

  it("adds the photo-and-video column only when enabled", async () => {
    const wrapper = await mountComponent(AppointmentTable, {
      props: { appointments, picAndVidEnabled: true },
    });
    expect(
      wrapper
        .findComponent({ name: "VDataTable" })
        .props("headers")
        .map((h) => h.key),
    ).toContain("picAndVid");
  });
});
