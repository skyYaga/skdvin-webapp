import { describe, it, expect, vi } from "vitest";
import { mountComponent, mockAdmin, mockAuthenticatedUser } from "../helpers";

const invalidFormStub = {
  template: "<form><slot /></form>",
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
};
import { createMockAppointment } from "../fixtures";
import CustomerDataForm from "@/components/CustomerDataForm.vue";

describe("CustomerDataForm.vue", () => {
  it("renders customer fields", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment() },
    });
    const html = wrapper.html();
    expect(html).toContain("firstName");
    expect(html).toContain("email");
  });

  it("shows back and continue buttons when buttonVisible is true", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment(), buttonVisible: true },
    });
    expect(wrapper.html()).toContain("back");
    expect(wrapper.html()).toContain("continue");
  });

  it("hides back and continue buttons when buttonVisible is false", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment(), buttonVisible: false },
    });
    expect(wrapper.html()).not.toContain("back");
    expect(wrapper.html()).not.toContain("continue");
  });

  it("shows admin booking checkbox for admin users", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAdmin(),
    });
    // The checkbox label uses $t('booking.admin') which our identity mock returns as-is
    expect(wrapper.html()).toContain("booking.admin");
  });

  it("hides admin booking checkbox for regular users", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAuthenticatedUser(),
    });
    expect(wrapper.html()).not.toContain("booking.admin");
  });

  it("shows jumper detail forms by default", async () => {
    const appointment = createMockAppointment({ tandem: 2 });
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment },
    });
    expect(
      wrapper.findAllComponents({ name: "JumperDetailsForm" }).length,
    ).toBeGreaterThan(0);
  });

  it("emits on-customer-data-back when back is called (with admin booking to skip jumper collection)", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment(), buttonVisible: true },
    });
    // Set adminBooking = true so onCustomerDataFilled skips JumperDetailsForm.getJumper()
    // (stubs don't have this method)
    wrapper.vm.adminBooking = true;
    wrapper.vm.back();
    expect(wrapper.emitted("on-customer-data-back")).toBeTruthy();
  });

  it("does not emit on-customer-data-continue when form validation fails", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment() },
      stubs: { "v-form": invalidFormStub },
    });
    wrapper.vm.adminBooking = true; // skip jumperDetails.getJumper() which stubs lack
    await wrapper.vm.validate();
    expect(wrapper.emitted("on-customer-data-continue")).toBeFalsy();
  });

  it("emits update-appointment-note when note is updated", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment() },
    });

    wrapper.vm.updateAppointmentNote("Test note");
    expect(wrapper.emitted("update-appointment-note")).toBeTruthy();
    expect(wrapper.emitted("update-appointment-note")[0][0]).toBe("Test note");
  });

  it("gives every contact field an autocomplete hint for autofill", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment() },
    });
    const byLabel = Object.fromEntries(
      wrapper
        .findAllComponents({ name: "VTextField" })
        .map((f) => [f.props("label"), f.attributes("autocomplete")]),
    );
    expect(byLabel).toMatchObject({
      firstName: "given-name",
      lastName: "family-name",
      tel: "tel",
      "email.email": "email",
      zip: "postal-code",
      city: "address-level2",
    });
  });

  it("accepts international zip codes", async () => {
    const wrapper = await mountComponent(CustomerDataForm, {
      props: { appointment: createMockAppointment() },
    });
    const zip = wrapper
      .findAllComponents({ name: "VTextField" })
      .find((f) => f.props("label") === "zip");
    const check = (v) =>
      zip
        .props("rules")
        .map((r) => r(v))
        .find((r) => r !== true) ?? true;
    expect(check("12345")).toBe(true);
    expect(check("1010")).toBe(true);
    expect(check("SW1A 1AA")).toBe(true);
    expect(check("ab")).toBe("rules.zipValid");
  });
});
