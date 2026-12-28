import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockJumpdayStore,
  createMockAppointmentsStore,
} from "../helpers";

vi.mock("@/shared/jumpday-service", () => ({
  jumpdayService: {
    getJumpdays: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock("@/shared/appointment-service", () => ({
  appointmentService: {
    getAppointments: vi.fn().mockResolvedValue([
      {
        appointmentId: 1,
        date: "2026-03-15T10:00:00.000Z",
        tandem: 2,
        picOrVid: 0,
        picAndVid: 0,
        handcam: 0,
        state: "CONFIRMED",
        customer: {
          firstName: "Test",
          lastName: "User",
          email: "test@example.com",
          tel: "123",
          zip: "12345",
          city: "Berlin",
          jumpers: [],
        },
      },
    ]),
    searchSlots: vi.fn().mockResolvedValue([]),
  },
}));

const getComponent = () =>
  import("@/views/AppointmentsView.vue").then((m) => m.default);

describe("AppointmentsView.vue", () => {
  it("renders calendar picker after authorized load", async () => {
    const AppointmentsView = await getComponent();
    const wrapper = await mountComponent(AppointmentsView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "CalendarPicker" }).exists()).toBe(
      true,
    );
  });

  it("shows appointment heading when authorized", async () => {
    const AppointmentsView = await getComponent();
    const wrapper = await mountComponent(AppointmentsView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("appointment.appointments");
  });

  it("shows appointment overview cards when appointments are loaded", async () => {
    // The vi.mock for appointment-service returns 1 appointment from getAppointments.
    // After onMounted flushes, the store has appointments and AppointmentOverview cards render.
    const AppointmentsView = await getComponent();
    const wrapper = await mountComponent(AppointmentsView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(
      wrapper.findAllComponents({ name: "AppointmentOverview" }).length,
    ).toBeGreaterThan(0);
  });

  it("shows error alert when unauthorized", async () => {
    const { jumpdayService } = await import("@/shared/jumpday-service");
    jumpdayService.getJumpdays.mockResolvedValueOnce(401);

    const AppointmentsView = await getComponent();
    const wrapper = await mountComponent(AppointmentsView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("accessdenied");
  });

  it("loads jumpdays for the month of the date query parameter on mount", async () => {
    const { jumpdayService } = await import("@/shared/jumpday-service");
    jumpdayService.getJumpdays.mockClear();

    const AppointmentsView = await getComponent();
    await mountComponent(AppointmentsView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
      route: { path: "/de/appointments", query: { date: "2026-04-01" } },
    });
    await flushPromises();

    // Must load April's jumpdays, not the current month
    expect(jumpdayService.getJumpdays).toHaveBeenCalledWith(
      "2026-04",
      expect.any(String),
    );
  });

  it("shows JumpdayAppointmentStatsPanel when jumpday is jumping", async () => {
    const AppointmentsView = await getComponent();
    const wrapper = await mountComponent(AppointmentsView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore({
          jumpdays: [
            {
              date: new Date().toISOString().substr(0, 10),
              jumping: true,
              slots: [],
            },
          ],
        }),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    // dateSelected and loadJumpday would normally set jumpday.jumping
    wrapper.vm.jumpday = {
      date: new Date().toISOString().substr(0, 10),
      jumping: true,
      slots: [],
    };
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "JumpdayAppointmentStatsPanel" }).exists(),
    ).toBe(true);
  });
});
