import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAuthenticatedUser,
  createMockAppointmentsStore,
} from "../helpers";
import AppointmentVerify from "@/views/AppointmentVerify.vue";

vi.mock("@/shared/appointment-service", () => ({
  appointmentService: {
    verifyAppointment: vi.fn().mockResolvedValue(""),
  },
}));

const getComponent = () =>
  import("@/views/AppointmentVerify.vue").then((m) => m.default);

describe("AppointmentVerify.vue", () => {
  it("shows a loading state until the link is checked", async () => {
    const AppointmentVerify = await getComponent();
    const wrapper = await mountComponent(AppointmentVerify, {
      auth: mockAuthenticatedUser(),
      stores: { appointments: createMockAppointmentsStore() },
      route: { query: { id: "123", token: "abc" } },
    });
    const page = wrapper.findComponent({ name: "ResultPage" });
    expect(page.props()).toMatchObject({
      type: "loading",
      title: "appointment.verify",
    });
    await flushPromises();
    expect(page.props()).toMatchObject({
      type: "success",
      title: "appointment.confirmation.success",
    });
    expect(wrapper.text()).toContain("result.verified");
  });

  it("shows success message on successful verification", async () => {
    const AppointmentVerify = await getComponent();
    const wrapper = await mountComponent(AppointmentVerify, {
      auth: mockAuthenticatedUser(),
      stores: { appointments: createMockAppointmentsStore() },
      route: { query: { id: "123", token: "abc" } },
    });
    await flushPromises();
    expect(wrapper.vm.alertType).toBe("success");
    expect(wrapper.vm.message).toBe("appointment.confirmation.success");
  });

  it("loaded becomes true after verification", async () => {
    const AppointmentVerify = await getComponent();
    const wrapper = await mountComponent(AppointmentVerify, {
      auth: mockAuthenticatedUser(),
      stores: { appointments: createMockAppointmentsStore() },
      route: { query: { id: "123", token: "abc" } },
    });
    await flushPromises();
    expect(wrapper.vm.loaded).toBe(true);
  });

  it("shows error message when verification fails", async () => {
    const { appointmentService } = await import("@/shared/appointment-service");
    appointmentService.verifyAppointment.mockResolvedValueOnce("Some error");

    const AppointmentVerify = await getComponent();
    const wrapper = await mountComponent(AppointmentVerify, {
      auth: mockAuthenticatedUser(),
      stores: { appointments: createMockAppointmentsStore() },
      route: { query: { id: "123", token: "abc" } },
    });
    await flushPromises();
    expect(wrapper.vm.alertType).toBe("error");
    expect(wrapper.vm.message).toBe("appointment.confirmation.error");
  });
});
