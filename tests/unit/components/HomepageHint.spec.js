import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin, createMockSettingsStore } from "../helpers";
import HomepageHint from "@/components/HomepageHint.vue";

describe("HomepageHint.vue", () => {
  it("does not render hint when commonSettings is empty", async () => {
    const wrapper = await mountComponent(HomepageHint, {
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore({ commonSettings: {} }) },
    });
    expect(wrapper.html()).not.toContain("v-alert");
  });

  it("does not render hint when title and hint are empty strings", async () => {
    const wrapper = await mountComponent(HomepageHint, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore({
          commonSettings: { homepageHintTitle: "", homepageHint: "" },
        }),
      },
    });
    expect(wrapper.html()).not.toContain("v-alert");
  });

  it("renders alert when homepageHintTitle is set", async () => {
    const wrapper = await mountComponent(HomepageHint, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore({
          commonSettings: {
            homepageHintTitle: "Important Notice",
            homepageHint: "",
          },
        }),
      },
    });
    expect(wrapper.html()).toContain("Important Notice");
  });

  it("renders alert when homepageHint is set", async () => {
    const wrapper = await mountComponent(HomepageHint, {
      auth: mockAdmin(),
      stores: {
        settings: createMockSettingsStore({
          commonSettings: {
            homepageHintTitle: "",
            homepageHint: "Closed this weekend",
          },
        }),
      },
    });
    expect(wrapper.html()).toContain("Closed this weekend");
  });
});
