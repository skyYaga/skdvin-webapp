import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockJumpdayStore,
  createMockAppointmentsStore,
} from "../helpers";
import { createMockAppointment } from "../fixtures";

const invalidCustomerDataFormStub = {
  name: "CustomerDataForm",
  template: "<div />",
  data() {
    return { adminBooking: false };
  },
  methods: { validate: vi.fn().mockResolvedValue(false) },
};
const validEditAppointmentPanelStub = {
  name: "EditAppointmentAdminPanel",
  template: "<div />",
  methods: { validate: vi.fn().mockResolvedValue(true) },
};

const mockAppointment = createMockAppointment();

// The appointment date is '2026-03-15T10:00:00.000Z'. loadSlots will call
// getJumpdayByDate('2026-03-15'), so the mock must return a jumpday with that date.
vi.mock("@/shared/appointment-service", () => ({
  appointmentService: {
    getAppointment: vi.fn().mockResolvedValue({
      appointmentId: 1,
      date: "2026-03-15T10:00:00.000Z",
      tandem: 2,
      picOrVid: 1,
      picAndVid: 0,
      handcam: 0,
      state: "CONFIRMED",
      customer: {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        tel: "123456",
        zip: "12345",
        city: "Berlin",
        jumpers: [],
      },
    }),
    updateAppointment: vi.fn().mockResolvedValue({ success: true }),
    updateAdminAppointment: vi.fn().mockResolvedValue({ success: true }),
    deleteAppointment: vi.fn().mockResolvedValue({ success: true }),
    searchSlots: vi.fn().mockResolvedValue([]),
    getAppointments: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock("@/shared/jumpday-service", () => ({
  jumpdayService: {
    getJumpdays: vi.fn().mockResolvedValue([
      {
        date: "2026-03-15",
        jumping: true,
        slots: [
          {
            time: "10:00",
            tandemTotal: 5,
            picOrVidTotal: 2,
            picAndVidTotal: 0,
            handcamTotal: 0,
            appointments: [],
          },
          {
            time: "11:00",
            tandemTotal: 5,
            picOrVidTotal: 2,
            picAndVidTotal: 0,
            handcamTotal: 0,
            appointments: [],
          },
        ],
      },
    ]),
  },
}));

const getComponent = () =>
  import("@/views/AppointmentDetails.vue").then((m) => m.default);

describe("AppointmentDetails.vue", () => {
  it("renders appointment details heading after load", async () => {
    const AppointmentDetails = await getComponent();
    const wrapper = await mountComponent(AppointmentDetails, {
      props: { id: 1 },
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("appointment.details");
  });

  it("renders CustomerDataForm after loading appointment", async () => {
    const AppointmentDetails = await getComponent();
    const wrapper = await mountComponent(AppointmentDetails, {
      props: { id: 1 },
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "CustomerDataForm" }).exists()).toBe(
      true,
    );
  });

  it("shows update button after loading", async () => {
    const AppointmentDetails = await getComponent();
    const wrapper = await mountComponent(AppointmentDetails, {
      props: { id: 1 },
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("update");
  });

  it("shows delete button after loading", async () => {
    const AppointmentDetails = await getComponent();
    const wrapper = await mountComponent(AppointmentDetails, {
      props: { id: 1 },
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("appointment.delete.message");
  });

  it("shows back to overview button", async () => {
    const AppointmentDetails = await getComponent();
    const wrapper = await mountComponent(AppointmentDetails, {
      props: { id: 1 },
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("appointment.overview.back");
  });

  it("updateAppointmentNote updates local appointment", async () => {
    const AppointmentDetails = await getComponent();
    const wrapper = await mountComponent(AppointmentDetails, {
      props: { id: 1 },
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
    });
    await flushPromises();
    wrapper.vm.updateAppointmentNote("Test note");
    expect(wrapper.vm.localAppointment.note).toBe("Test note");
  });

  it("updateAppointment does not call store when CustomerDataForm.validate returns false", async () => {
    const { appointmentService } = await import("@/shared/appointment-service");
    appointmentService.updateAppointment.mockClear();
    appointmentService.updateAdminAppointment.mockClear();

    const AppointmentDetails = await getComponent();
    const wrapper = await mountComponent(AppointmentDetails, {
      props: { id: 1 },
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore(),
        appointments: createMockAppointmentsStore(),
      },
      stubs: {
        CustomerDataForm: invalidCustomerDataFormStub,
        EditAppointmentAdminPanel: validEditAppointmentPanelStub,
      },
    });
    await flushPromises();

    await wrapper.vm.updateAppointment();
    expect(appointmentService.updateAppointment).not.toHaveBeenCalled();
    expect(appointmentService.updateAdminAppointment).not.toHaveBeenCalled();
  });
});
