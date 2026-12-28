import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockAdmin, createMockSettingsStore } from "../helpers";

vi.mock("@/shared/settings-service", () => ({
  settingsService: {
    getSettings: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { key: "value" } }),
    getCommonSettings: vi
      .fn()
      .mockResolvedValue({ success: true, payload: {} }),
  },
}));

const getComponent = () =>
  import("@/views/SettingsView.vue").then((m) => m.default);

describe("SettingsView.vue", () => {
  it("renders settings heading", async () => {
    const SettingsView = await getComponent();
    const wrapper = await mountComponent(SettingsView, {
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.html()).toContain("settings.settings");
  });

  it("loads settings on mount", async () => {
    const SettingsView = await getComponent();
    const wrapper = await mountComponent(SettingsView, {
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    });
    await flushPromises();
    // After loading, settings should be populated
    expect(wrapper.vm.settings).toBeTruthy();
  });
});
