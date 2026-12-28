import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  mockAuthenticatedUser,
  createMockSettingsStore,
} from "../helpers";

// Stub that simulates a Vuetify 3 v-form with validation failure.
// In Vuetify 3, form.validate() returns Promise<{ valid: boolean }>.
// The bug: `if (form.value.validate())` is always truthy (a Promise is truthy).
const invalidFormStub = {
  template: "<form><slot /></form>",
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
};

vi.mock("@/shared/appointment-service", () => ({
  appointmentService: {
    searchSlots: vi.fn().mockResolvedValue([]),
    saveAppointment: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
    saveAdminAppointment: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
  },
}));

vi.mock("@/shared/settings-service", () => ({
  settingsService: {
    getCommonSettings: vi
      .fn()
      .mockResolvedValue({ success: true, payload: null }),
  },
}));

const getComponent = () =>
  import("@/components/BookAppointment.vue").then((m) => m.default);

describe("BookAppointment.vue", () => {
  it("renders tandem count selection", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.html()).toContain("tandem.count");
  });

  it("shows search button", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.html()).toContain("search");
  });

  it("does not show slot selection panel initially", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    expect(
      wrapper.findComponent({ name: "AvailableSlotsPanel" }).exists(),
    ).toBe(false);
  });

  it("does not show customer data form initially", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.findComponent({ name: "CustomerDataForm" }).exists()).toBe(
      false,
    );
  });

  it("does not show confirmation form initially", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    expect(
      wrapper.findComponent({ name: "CustomerConfirmationForm" }).exists(),
    ).toBe(false);
  });

  it("shows customer data form after selectSlot is called", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    wrapper.vm.selectSlot("2026-03-15", "10:00");
    await flushPromises();
    expect(wrapper.findComponent({ name: "CustomerDataForm" }).exists()).toBe(
      true,
    );
  });

  it("shows confirmation form after continueToConfirmation is called", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    wrapper.vm.continueToConfirmation({});
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "CustomerConfirmationForm" }).exists(),
    ).toBe(true);
  });

  it("goes back to customer data form from confirmation", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    // Set a valid date so $d() in the template renders without error
    wrapper.vm.selectSlot("2026-03-15", "10:00");
    await flushPromises();
    wrapper.vm.continueToConfirmation({});
    await flushPromises();
    wrapper.vm.backToCustomerData();
    await flushPromises();
    expect(wrapper.findComponent({ name: "CustomerDataForm" }).exists()).toBe(
      true,
    );
    expect(
      wrapper.findComponent({ name: "CustomerConfirmationForm" }).exists(),
    ).toBe(false);
  });

  it("resets all panels on resetForm", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    wrapper.vm.selectSlot("2026-03-15", "10:00");
    await flushPromises();
    wrapper.vm.resetForm();
    await flushPromises();
    expect(wrapper.findComponent({ name: "CustomerDataForm" }).exists()).toBe(
      false,
    );
    expect(
      wrapper.findComponent({ name: "AvailableSlotsPanel" }).exists(),
    ).toBe(false);
  });

  it("shows admin tandem items for admin users", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    });
    const [tandem, picOrVid] = wrapper.findAllComponents({ name: "VSelect" });
    expect(tandem.props("items")).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(picOrVid.props("items")).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("shows regular tandem items for non-admin users", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      auth: mockAuthenticatedUser(),
      stores: { settings: createMockSettingsStore() },
    });
    // customers book at most 4 online (groups of 5+ are asked to email)
    const [tandem, picOrVid] = wrapper.findAllComponents({ name: "VSelect" });
    expect(tandem.props("items")).toEqual([1, 2, 3, 4]);
    expect(picOrVid.props("items")).toEqual([0, 1, 2, 3, 4]);
  });

  it("styles the search button as the primary submit action", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    const search = wrapper
      .findAllComponents({ name: "VBtn" })
      .find((b) => b.text() === "booking.searchSlots");
    expect(search.props("color")).toBe("primary");
    expect(search.attributes("type")).toBe("submit");
  });

  it("renders InfoDialog for each visible selection field (tandem, picOrVid, handcam)", async () => {
    const BookAppointment = await getComponent();
    // Use a custom v-select stub that only renders the Vuetify 3 'append' slot.
    // With the wrong Vuetify 2 slot name (#append-outer) the InfoDialogs are silently dropped.
    const vSelectStub = { template: '<div><slot name="append" /></div>' };
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
      stubs: { "v-select": vSelectStub },
    });
    // tandem + picOrVid + handcam = 3 (picAndVid hidden because picAndVidEnabled is unset)
    expect(wrapper.findAllComponents({ name: "InfoDialog" }).length).toBe(3);
  });

  it("renders InfoDialog for picAndVid field when picAndVidEnabled is true", async () => {
    const BookAppointment = await getComponent();
    const vSelectStub = { template: '<div><slot name="append" /></div>' };
    const wrapper = await mountComponent(BookAppointment, {
      stores: {
        settings: createMockSettingsStore({
          commonSettings: {
            selfassignment: "READONLY",
            picAndVidEnabled: true,
            dropzone: { name: "Test", priceListUrl: "" },
          },
        }),
      },
      stubs: { "v-select": vSelectStub },
    });
    // tandem + picOrVid + picAndVid + handcam = 4
    expect(wrapper.findAllComponents({ name: "InfoDialog" }).length).toBe(4);
  });

  it("does not show slot selection when form validation fails", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
      stubs: { "v-form": invalidFormStub },
    });
    await wrapper.vm.searchForSlots();
    await flushPromises();
    expect(wrapper.vm.step).toBe(1);
    expect(
      wrapper.findComponent({ name: "AvailableSlotsPanel" }).exists(),
    ).toBe(false);
  });

  it("updateAppointmentNote updates appointment note value", async () => {
    const BookAppointment = await getComponent();
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    });
    wrapper.vm.updateAppointmentNote("Test note");
    expect(wrapper.vm.appointment.note).toBe("Test note");
  });

  describe("stepper", () => {
    const mount = async (opts = {}) => {
      const BookAppointment = await getComponent();
      return mountComponent(BookAppointment, {
        stores: { settings: createMockSettingsStore() },
        ...opts,
      });
    };

    it("has four steps in booking order", async () => {
      const wrapper = await mount();
      const items = wrapper.findAllComponents({ name: "VStepperItem" });
      expect(items.map((i) => i.props("title"))).toEqual([
        "booking.steps.selection",
        "booking.steps.date",
        "booking.steps.details",
        "booking.steps.review",
      ]);
      expect(items[0].attributes("aria-current")).toBe("step");
    });

    it("shows the requirements on the first step", async () => {
      const wrapper = await mount();
      expect(
        wrapper.findComponent({ name: "BookingRequirements" }).exists(),
      ).toBe(true);
    });

    it("shows the group hint for customers only", async () => {
      const customer = await mount();
      expect(
        customer.findAllComponents({ name: "VSelect" })[0].props("hint"),
      ).toBe("booking.groupHint");
      const admin = await mount({ auth: mockAdmin() });
      expect(
        admin.findAllComponents({ name: "VSelect" })[0].props("hint"),
      ).toBe("");
    });

    it("a successful search sorts the slots and goes to step 2", async () => {
      const { appointmentService } =
        await import("@/shared/appointment-service");
      appointmentService.searchSlots.mockResolvedValueOnce([
        { date: "2099-06-02", times: ["10:00"] },
        { date: "2099-06-01", times: ["12:00"] },
      ]);
      const wrapper = await mount();
      await wrapper.vm.searchForSlots();
      await flushPromises();
      expect(wrapper.vm.step).toBe(2);
      const panel = wrapper.findComponent({ name: "AvailableSlotsPanel" });
      expect(panel.props("slots").map((s) => s.date)).toEqual([
        "2099-06-01",
        "2099-06-02",
      ]);
    });

    it("a new search clears the chosen slot but keeps the customer data", async () => {
      const wrapper = await mount();
      wrapper.vm.selectSlot("2099-06-01", "10:00");
      wrapper.vm.updateCustomer({
        ...wrapper.vm.appointment.customer,
        email: "a@b.de",
      });
      await flushPromises();
      expect(wrapper.vm.step).toBe(3);

      await wrapper.vm.searchForSlots();
      await flushPromises();
      expect(wrapper.vm.appointment.selectedDate).toBeNull();
      expect(wrapper.vm.appointment.selectedTime).toBeNull();
      expect(wrapper.vm.appointment.customer.email).toBe("a@b.de");
      // the details step can only be reached again by picking a slot
      expect(wrapper.vm.furthest).toBe(2);
      expect(wrapper.vm.canJumpTo(3)).toBe(false);
    });

    it("reached steps stay reachable from the header, the review step never", async () => {
      const wrapper = await mount();
      wrapper.vm.selectSlot("2099-06-01", "10:00");
      wrapper.vm.continueToConfirmation(wrapper.vm.appointment.customer);
      await flushPromises();
      expect(wrapper.vm.step).toBe(4);
      wrapper.vm.editStep("date");
      await flushPromises();
      expect(wrapper.vm.step).toBe(2);
      expect(wrapper.vm.canJumpTo(1)).toBe(true);
      expect(wrapper.vm.canJumpTo(2)).toBe(false);
      expect(wrapper.vm.canJumpTo(3)).toBe(true);
      expect(wrapper.vm.canJumpTo(4)).toBe(false);
    });

    it("start over clears everything and returns to step 1", async () => {
      const wrapper = await mount();
      wrapper.vm.selectSlot("2099-06-01", "10:00");
      wrapper.vm.updateCustomer({
        ...wrapper.vm.appointment.customer,
        firstName: "Max",
      });
      await flushPromises();
      wrapper.vm.resetForm();
      await flushPromises();
      expect(wrapper.vm.step).toBe(1);
      expect(wrapper.vm.furthest).toBe(1);
      expect(wrapper.vm.appointment.customer.firstName).toBe("");
      expect(wrapper.vm.appointment.selectedDate).toBeNull();
    });

    it("moves focus to the heading of the new step", async () => {
      const wrapper = await mount({ attachTo: document.body });
      wrapper.vm.selectSlot("2099-06-01", "10:00");
      await flushPromises();
      await new Promise((r) => setTimeout(r, 0));
      expect(document.activeElement?.id).toBe("booking-step-3");
      wrapper.unmount();
    });

    it("passes the chosen slot to the slot panel so it can be marked", async () => {
      const wrapper = await mount();
      await wrapper.vm.searchForSlots();
      wrapper.vm.selectSlot("2099-06-01", "10:00");
      wrapper.vm.goTo(2);
      await flushPromises();
      const panel = wrapper.findComponent({ name: "AvailableSlotsPanel" });
      expect(panel.props("selectedDate")).toBe("2099-06-01");
      expect(panel.props("selectedTime")).toBe("10:00");
    });
  });
});
