import { describe, it, expect, vi, beforeEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  mockAuthenticatedUser,
  createMockAppointmentsStore,
  createMockSettingsStore,
} from "../helpers";

const invalidFormStub = {
  template: "<form><slot /></form>",
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
};
import { createMockAppointment } from "../fixtures";

vi.mock("@/shared/appointment-service", () => ({
  appointmentService: {
    saveAppointment: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
    saveAdminAppointment: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
  },
}));

const getComponent = () =>
  import("@/components/CustomerConfirmationForm.vue").then((m) => m.default);

describe("CustomerConfirmationForm.vue", () => {
  it("renders appointment details panel", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
    });
    expect(
      wrapper.findComponent({ name: "AppointmentDetailsPanel" }).exists(),
    ).toBe(true);
  });

  it("shows regulations and privacy checkboxes for regular users", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAuthenticatedUser(),
    });
    expect(wrapper.html()).toContain("jumpregulations.accept");
    // Privacy policy section is rendered (contains a checkbox with privacy rules)
    expect(wrapper.html()).toContain("rules.privacyPolicy");
  });

  it("hides regulations checkboxes for admin users", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).not.toContain("jumpregulations.accept");
  });

  it("shows back button", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
    });
    expect(wrapper.html()).toContain("back");
  });

  it("emits on-customer-confirmation-back when back is called", async () => {
    const CustomerConfirmationForm = await getComponent();
    const appointment = createMockAppointment();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment },
    });
    wrapper.vm.back();
    expect(wrapper.emitted("on-customer-confirmation-back")).toBeTruthy();
  });

  it("does not save appointment when form validation fails", async () => {
    const { appointmentService } = await import("@/shared/appointment-service");
    appointmentService.saveAppointment.mockClear();

    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      stubs: { "v-form": invalidFormStub },
    });
    await wrapper.vm.saveAppointment();
    expect(appointmentService.saveAppointment).not.toHaveBeenCalled();
  });

  it("isAdminOrModerator is true for admin", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.isAdminOrModerator).toBe(true);
  });

  describe("booking result", () => {
    const validFormStub = {
      template: "<form><slot /></form>",
      methods: {
        validate: vi.fn().mockResolvedValue({ valid: true }),
        reset: vi.fn(),
        resetValidation: vi.fn(),
      },
    };
    const mountValid = async () => {
      const CustomerConfirmationForm = await getComponent();
      const wrapper = await mountComponent(CustomerConfirmationForm, {
        props: { appointment: createMockAppointment() },
        auth: mockAuthenticatedUser(),
        stubs: { "v-form": validFormStub },
      });
      const push = vi.spyOn(wrapper.vm.$router, "push").mockResolvedValue();
      return { wrapper, push };
    };

    it("a failed booking stays on the step and shows the reason", async () => {
      const { appointmentService } =
        await import("@/shared/appointment-service");
      appointmentService.saveAppointment.mockResolvedValueOnce({
        success: false,
        message: "Slot no longer available",
      });
      const { wrapper, push } = await mountValid();
      await wrapper.vm.saveAppointment();
      await flushPromises();
      expect(push).not.toHaveBeenCalled();
      const alert = wrapper
        .findAllComponents({ name: "VAlert" })
        .find((a) => a.props("type") === "error");
      expect(alert.text()).toContain("booking.failed");
      expect(alert.text()).toContain("Slot no longer available");
      expect(alert.text()).toContain("booking.failedHint");
      expect(wrapper.vm.loading).toBe(false);
    });

    it("a successful booking opens the confirmation page", async () => {
      const { wrapper, push } = await mountValid();
      await wrapper.vm.saveAppointment();
      await flushPromises();
      expect(push).toHaveBeenCalledWith({
        name: "appointment-confirm",
        query: { noemail: false },
      });
      expect(wrapper.vm.errorMessage).toBeNull();
    });

    it("retrying clears the previous error", async () => {
      const { appointmentService } =
        await import("@/shared/appointment-service");
      appointmentService.saveAppointment.mockResolvedValueOnce({
        success: false,
        message: "x",
      });
      const { wrapper } = await mountValid();
      await wrapper.vm.saveAppointment();
      await flushPromises();
      expect(wrapper.vm.errorMessage).toBe("x");
      await wrapper.vm.saveAppointment();
      await flushPromises();
      expect(wrapper.vm.errorMessage).toBeNull();
    });
  });

  it("tells customers about the confirmation email", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAuthenticatedUser(),
    });
    expect(wrapper.text()).toContain("booking.emailHint");
    expect(wrapper.text()).toContain("jumpregulations.intro");
  });

  it("links the price list when the dropzone has one", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.find('a[href="https://example.com/prices"]').exists()).toBe(
      true,
    );
  });

  it("forwards edit requests from the summary", async () => {
    const CustomerConfirmationForm = await getComponent();
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
    });
    wrapper
      .findComponent({ name: "AppointmentDetailsPanel" })
      .vm.$emit("edit", "date");
    expect(wrapper.emitted("on-edit-step")[0]).toEqual(["date"]);
  });
});
