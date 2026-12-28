import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../../helpers";
import AdminSettingsPanel from "@/components/settings/AdminSettingsPanel.vue";

const defaultAdminSettings = () => ({
  tandemsFrom: "09:00",
  tandemsTo: "18:00",
  interval: "1:00",
  tandemCount: 4,
  picOrVidCount: 2,
  picAndVidCount: 1,
  handcamCount: 1,
  bccMail: "",
});

describe("AdminSettingsPanel.vue", () => {
  it("renders admin settings title", async () => {
    const wrapper = await mountComponent(AdminSettingsPanel, {
      props: { adminSettings: defaultAdminSettings() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("settings.admin");
  });

  it("renders tandem count select", async () => {
    const wrapper = await mountComponent(AdminSettingsPanel, {
      props: { adminSettings: defaultAdminSettings() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("tandem.tandems");
  });

  it("renders from/to time fields", async () => {
    const wrapper = await mountComponent(AdminSettingsPanel, {
      props: { adminSettings: defaultAdminSettings() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("from");
    expect(wrapper.html()).toContain("to");
  });

  it("emits update-admin-settings when updateAdminSettings is called", async () => {
    const wrapper = await mountComponent(AdminSettingsPanel, {
      props: { adminSettings: defaultAdminSettings() },
      auth: mockAdmin(),
    });
    wrapper.vm.updateAdminSettings();
    expect(wrapper.emitted("update-admin-settings")).toBeTruthy();
  });

  it("syncs tmpAdminSettings when adminSettings prop changes", async () => {
    const adminSettings = defaultAdminSettings();
    const wrapper = await mountComponent(AdminSettingsPanel, {
      props: { adminSettings },
      auth: mockAdmin(),
    });
    await wrapper.setProps({
      adminSettings: { ...adminSettings, tandemCount: 8 },
    });
    expect(wrapper.vm.tmpAdminSettings.tandemCount).toBe(8);
  });
});
