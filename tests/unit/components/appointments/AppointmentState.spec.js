import { describe, it, expect, vi } from "vitest";
import {
  mountComponent,
  mockAdmin,
  createMockAppointmentsStore,
} from "../../helpers";
import { createMockAppointment } from "../../fixtures";
import AppointmentStateChip from "@/components/appointments/AppointmentStateChip.vue";

vi.mock("@/shared/appointment-service", () => ({
  appointmentService: {
    updateAppointmentState: vi.fn().mockResolvedValue(""),
  },
}));

const getToggle = () =>
  import("@/components/appointments/AppointmentStateToggle.vue").then(
    (m) => m.default,
  );

describe("AppointmentStateChip.vue", () => {
  it.each([
    ["UNCONFIRMED", "warning", "mdi-email-alert-outline"],
    ["CONFIRMED", "info", "mdi-check"],
    ["ACTIVE", "success", "mdi-parachute"],
    ["DONE", "secondary", "mdi-check-all"],
  ])(
    "shows %s as text with icon, not by colour only",
    async (state, color, icon) => {
      const wrapper = await mountComponent(AppointmentStateChip, {
        props: { state },
      });
      const chip = wrapper.findComponent({ name: "VChip" });
      expect(chip.text()).toBe(`appointmentState.${state}`);
      expect(chip.props()).toMatchObject({ color, prependIcon: icon });
    },
  );

  it('falls back to "confirmed" for an unknown state', async () => {
    const wrapper = await mountComponent(AppointmentStateChip, {
      props: { state: "WHATEVER" },
    });
    expect(wrapper.text()).toBe("appointmentState.CONFIRMED");
  });
});

describe("AppointmentStateToggle.vue", () => {
  it("reflects the current state", async () => {
    const AppointmentStateToggle = await getToggle();
    const wrapper = await mountComponent(AppointmentStateToggle, {
      props: { appointment: createMockAppointment({ state: "ACTIVE" }) },
    });
    expect(
      wrapper.findComponent({ name: "VBtnToggle" }).props("modelValue"),
    ).toBe("ACTIVE");
    const pressed = wrapper
      .findAllComponents({ name: "VBtn" })
      .map((b) => [b.props("value"), b.attributes("aria-pressed")]);
    expect(pressed).toEqual([
      ["CONFIRMED", "false"],
      ["ACTIVE", "true"],
      ["DONE", "false"],
    ]);
  });

  it("names the group after the customer", async () => {
    const AppointmentStateToggle = await getToggle();
    const wrapper = await mountComponent(AppointmentStateToggle, {
      props: { appointment: createMockAppointment() },
    });
    expect(
      wrapper.findComponent({ name: "VBtnToggle" }).attributes("aria-label"),
    ).toBe("appointmentState.label");
  });

  it("a failed change shows an error", async () => {
    const { appointmentService } = await import("@/shared/appointment-service");
    appointmentService.updateAppointmentState.mockResolvedValueOnce(
      new Error("nope"),
    );
    const { useNotify } = await import("@/composables/useNotify");
    const AppointmentStateToggle = await getToggle();
    const appointment = createMockAppointment({
      appointmentId: 7,
      state: "CONFIRMED",
    });
    const wrapper = await mountComponent(AppointmentStateToggle, {
      props: { appointment },
      auth: mockAdmin(),
      stores: {
        appointments: createMockAppointmentsStore({
          appointments: [appointment],
        }),
      },
    });
    await wrapper.vm.changeAppointmentState("ACTIVE");
    expect(useNotify().state).toMatchObject({
      show: true,
      color: "error",
      text: "appointmentState.changeError",
    });
    useNotify().close();
  });

  it("does nothing when the current state is chosen again", async () => {
    const { appointmentService } = await import("@/shared/appointment-service");
    appointmentService.updateAppointmentState.mockClear();
    const AppointmentStateToggle = await getToggle();
    const wrapper = await mountComponent(AppointmentStateToggle, {
      props: { appointment: createMockAppointment({ state: "DONE" }) },
      auth: mockAdmin(),
    });
    await wrapper.vm.changeAppointmentState("DONE");
    expect(appointmentService.updateAppointmentState).not.toHaveBeenCalled();
  });
});
