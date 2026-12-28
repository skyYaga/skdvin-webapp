import { describe, it, expect } from "vitest";
import { mountComponent } from "../helpers";
import CommonSettingsPanel from "@/components/settings/CommonSettingsPanel.vue";

const defaultSettings = {
  selfAssignmentMode: "NONE",
  picAndVidEnabled: false,
  dropzone: { name: "Test DZ" },
};

describe("CommonSettingsPanel.vue", () => {
  it("renders without errors", async () => {
    const wrapper = await mountComponent(CommonSettingsPanel, {
      props: { commonSettings: defaultSettings },
    });
    expect(wrapper.exists()).toBe(true);
  });

  it("displays self-assignment mode selector", async () => {
    const wrapper = await mountComponent(CommonSettingsPanel, {
      props: { commonSettings: defaultSettings },
    });
    expect(wrapper.html()).toContain("selfassignment");
  });

  it("emits update-common-settings when updateCommonSettings is called", async () => {
    const wrapper = await mountComponent(CommonSettingsPanel, {
      props: { commonSettings: defaultSettings },
    });

    wrapper.vm.tmpCommonSettings.selfAssignmentMode = "READONLY";
    wrapper.vm.updateCommonSettings();
    await wrapper.vm.$nextTick();

    const emitted = wrapper.emitted("update-common-settings");
    expect(emitted).toBeTruthy();
    expect(emitted[0][0].selfAssignmentMode).toBe("READONLY");
  });

  it("syncs local state when commonSettings prop changes", async () => {
    const wrapper = await mountComponent(CommonSettingsPanel, {
      props: { commonSettings: defaultSettings },
    });

    await wrapper.setProps({
      commonSettings: { ...defaultSettings, selfAssignmentMode: "NODELETE" },
    });

    expect(wrapper.vm.tmpCommonSettings.selfAssignmentMode).toBe("NODELETE");
  });
});
