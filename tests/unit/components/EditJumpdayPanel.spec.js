import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockSettingsStore,
  createMockJumpdayStore,
} from "../helpers";
import EditJumpdayPanel from "@/components/EditJumpdayPanel.vue";

const invalidFormStub = {
  template: "<form><slot /></form>",
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
};

vi.mock("@/shared/settings-service", () => ({
  settingsService: {
    getSettings: vi.fn().mockResolvedValue({ success: true, payload: null }),
    updateSettings: vi.fn().mockResolvedValue({ success: true }),
    updateLocalSettings: vi.fn(),
  },
}));

vi.mock("@/shared/jumpday-service", () => ({
  jumpdayService: {
    addJumpday: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { date: "2026-03-15" } }),
    updateJumpday: vi.fn().mockResolvedValue({
      success: true,
      payload: { date: "2026-03-15", slots: [] },
    }),
    deleteJumpday: vi.fn().mockResolvedValue({ success: true }),
  },
}));

const createJumpdayWithSlots = (overrides = {}) => ({
  date: "2026-03-15",
  jumping: true,
  slots: [
    {
      time: "10:00",
      tandemTotal: 5,
      picOrVidTotal: 0,
      picAndVidTotal: 0,
      handcamTotal: 0,
      appointments: [],
    },
    {
      time: "12:00",
      tandemTotal: 5,
      picOrVidTotal: 0,
      picAndVidTotal: 0,
      handcamTotal: 0,
      appointments: [],
    },
  ],
  ...overrides,
});

describe("EditJumpdayPanel.vue", () => {
  it("renders operating toggle switch", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: { jumping: false } },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("operating");
  });

  it("shows save button when jumping is true and no slots exist", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: { jumping: true, date: "2026-03-15" } },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("save");
  });

  it("shows update and add slot buttons when jumping is true and slots exist", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: createJumpdayWithSlots() },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("update");
    expect(wrapper.html()).toContain("slot.add");
  });

  it("shows delete button when jumping is false and slots exist", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: createJumpdayWithSlots({ jumping: false }) },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("jumpday.delete");
  });

  it("emits handle-dirty-jumpday when toggleJumping is called", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: { jumping: false, date: "2026-03-15" } },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    wrapper.vm.toggleJumping();
    expect(wrapper.emitted("handle-dirty-jumpday")).toBeTruthy();
    const emittedJumpday = wrapper.emitted("handle-dirty-jumpday")[0][0];
    expect(emittedJumpday.jumping).toBe(true);
  });

  it("hasBookedAppointments is false when no appointments exist", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: createJumpdayWithSlots() },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.vm.hasBookedAppointments).toBe(false);
  });

  it("hasBookedAppointments is true when appointments exist in a slot", async () => {
    const jumpdayWithBookings = createJumpdayWithSlots({
      slots: [{ time: "10:00", appointments: [{ appointmentId: 1 }] }],
    });
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: jumpdayWithBookings },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.vm.hasBookedAppointments).toBe(true);
  });

  it("shows time range inputs when jumping is true and no slots", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: { jumping: true, date: "2026-03-15" } },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("from");
    expect(wrapper.html()).toContain("to");
  });

  it("does not emit handle-dirty-jumpday from addSlot when form validation fails", async () => {
    const wrapper = await mountComponent(EditJumpdayPanel, {
      props: { jumpday: createJumpdayWithSlots() },
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
        jumpday: createMockJumpdayStore(),
      },
      stubs: { "v-form": invalidFormStub },
    });
    await flushPromises();
    await wrapper.vm.addSlot();
    expect(wrapper.emitted("handle-dirty-jumpday")).toBeFalsy();
  });
});
