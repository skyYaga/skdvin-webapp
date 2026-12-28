import { describe, it, expect, vi } from "vitest";
import {
  mountComponent,
  mockAdmin,
  createMockAppointmentsStore,
} from "../helpers";
import { createMockAppointment } from "../fixtures";

vi.mock("@/shared/appointment-service", () => ({
  appointmentService: {
    updateAppointmentState: vi.fn().mockResolvedValue({ success: true }),
  },
}));

// Lazy import to avoid hoisting issues with vi.mock
const getComponent = () =>
  import("@/components/AppointmentOverview.vue").then((m) => m.default);

describe("AppointmentOverview.vue", () => {
  it("renders appointment ID and customer name", async () => {
    const AppointmentOverview = await getComponent();
    const appointment = createMockAppointment({ appointmentId: 42 });
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
      auth: mockAdmin(),
    });
    const html = wrapper.html();
    expect(html).toContain("42");
    expect(html).toContain("John");
  });

  it("shows picOrVid count when > 0", async () => {
    const AppointmentOverview = await getComponent();
    const appointment = createMockAppointment({
      picOrVid: 2,
      picAndVid: 0,
      handcam: 0,
    });
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("2");
  });

  it("hides picOrVid section when count is 0", async () => {
    const AppointmentOverview = await getComponent();
    const appointment = createMockAppointment({
      picOrVid: 0,
      picAndVid: 0,
      handcam: 0,
    });
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    });
    // The count "0" should not appear for photo/vid sections
    expect(wrapper.find('[data-testid="picOrVid"]').exists()).toBe(false);
  });

  it("shows note when appointment has one", async () => {
    const AppointmentOverview = await getComponent();
    const appointment = createMockAppointment({ note: "Special request" });
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    });
    expect(wrapper.html()).toContain("Special request");
  });

  it("hides note section when note is empty", async () => {
    const AppointmentOverview = await getComponent();
    const appointment = createMockAppointment({ note: "" });
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    });
    // No text area for empty notes
    expect(wrapper.find("textarea").exists()).toBe(false);
  });

  it("links the customer name to the details page with a real link (opens in new tab)", async () => {
    const AppointmentOverview = await getComponent();
    const appointment = createMockAppointment({ appointmentId: 42 });
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    });
    const link = wrapper.findComponent("a.appointment-link");
    expect(link.props("to")).toEqual({
      name: "appointment-details",
      params: { id: 42 },
    });
    // not the old <router-link custom> + <button role="link">
    expect(link.props("custom")).toBeUndefined();
    expect(wrapper.find('button[role="link"]').exists()).toBe(false);
  });

  it("shows the state chip and the state toggle for its appointment", async () => {
    const AppointmentOverview = await getComponent();
    const appointment = createMockAppointment({ state: "ACTIVE" });
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    });
    expect(
      wrapper.findComponent({ name: "AppointmentStateChip" }).props("state"),
    ).toBe("ACTIVE");
    expect(
      wrapper
        .findComponent({ name: "AppointmentStateToggle" })
        .props("appointment"),
    ).toEqual(appointment);
    expect(wrapper.classes()).toContain("appointment-card--active");
  });
});
