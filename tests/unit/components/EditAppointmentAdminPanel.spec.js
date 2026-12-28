import { describe, it, expect, vi } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import EditAppointmentAdminPanel from "@/components/EditAppointmentAdminPanel.vue";

const invalidFormStub = {
  template: "<form><slot /></form>",
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
};

const defaultAppointment = () => ({
  date: "2026-03-15T10:00:00.000Z",
  tandem: 2,
  picOrVid: 1,
  picAndVid: 0,
  handcam: 0,
});

const defaultSlots = () => ({
  tandemAvailable: 2,
  picOrVidAvailable: 1,
  picAndVidAvailable: 1,
  handcamAvailable: 1,
});

describe("EditAppointmentAdminPanel.vue", () => {
  it("renders SlotSelectionForm child component", async () => {
    const wrapper = await mountComponent(EditAppointmentAdminPanel, {
      props: { appointment: defaultAppointment(), slots: defaultSlots() },
      auth: mockAdmin(),
    });
    expect(wrapper.findComponent({ name: "SlotSelectionForm" }).exists()).toBe(
      true,
    );
  });

  it("renders tandem available count", async () => {
    const wrapper = await mountComponent(EditAppointmentAdminPanel, {
      props: { appointment: defaultAppointment(), slots: defaultSlots() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("tandem.tandems");
  });

  it("getTandemAvailable returns slots.tandemAvailable", async () => {
    const wrapper = await mountComponent(EditAppointmentAdminPanel, {
      props: { appointment: defaultAppointment(), slots: defaultSlots() },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.getTandemAvailable).toBe(2);
  });

  it("emits update-appointment when child emits", async () => {
    const wrapper = await mountComponent(EditAppointmentAdminPanel, {
      props: { appointment: defaultAppointment(), slots: defaultSlots() },
      auth: mockAdmin(),
    });
    const updatedAppointment = { ...defaultAppointment(), tandem: 3 };
    wrapper.vm.updateAppointment(updatedAppointment);
    expect(wrapper.emitted("update-appointment")).toBeTruthy();
    expect(wrapper.emitted("update-appointment")[0][0].tandem).toBe(3);
  });

  it("validate is exposed and callable", async () => {
    const wrapper = await mountComponent(EditAppointmentAdminPanel, {
      props: { appointment: defaultAppointment(), slots: defaultSlots() },
      auth: mockAdmin(),
    });
    expect(typeof wrapper.vm.validate).toBe("function");
  });

  it("validate returns false when form is invalid", async () => {
    const wrapper = await mountComponent(EditAppointmentAdminPanel, {
      props: { appointment: defaultAppointment(), slots: defaultSlots() },
      auth: mockAdmin(),
      stubs: { "v-form": invalidFormStub },
    });
    const result = await wrapper.vm.validate();
    expect(result).toBe(false);
  });
});
