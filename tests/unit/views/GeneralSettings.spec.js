import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockAdmin, createMockSettingsStore } from "../helpers";
import GeneralSettings from "@/views/GeneralSettings.vue";

vi.mock("@/shared/settings-service", () => ({
  settingsService: {
    getSettings: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    saveSettings: vi.fn().mockResolvedValue({ success: true }),
    updateSettings: vi.fn().mockResolvedValue({ success: true }),
    getCommonSettings: vi
      .fn()
      .mockResolvedValue({ success: true, payload: {} }),
    saveCommonSettings: vi.fn().mockResolvedValue({ success: true }),
    updateCommonSettings: vi.fn().mockResolvedValue({ success: true }),
  },
}));

describe("GeneralSettings.vue", () => {
  it("renders the settings heading", async () => {
    const wrapper = await mountComponent(GeneralSettings, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("settings.settings");
  });

  it("renders AdminSettingsPanel component", async () => {
    const wrapper = await mountComponent(GeneralSettings, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
      },
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "AdminSettingsPanel" }).exists()).toBe(
      true,
    );
  });

  it("renders CommonSettingsPanel component", async () => {
    const wrapper = await mountComponent(GeneralSettings, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
      },
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "CommonSettingsPanel" }).exists(),
    ).toBe(true);
  });

  it("renders LanguageSettingsPanel component", async () => {
    const wrapper = await mountComponent(GeneralSettings, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
      },
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "LanguageSettingsPanel" }).exists(),
    ).toBe(true);
  });

  it("shows save button", async () => {
    const wrapper = await mountComponent(GeneralSettings, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore(),
      },
    });
    expect(wrapper.html()).toContain("save");
  });
});
