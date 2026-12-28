import { describe, it, expect } from "vitest";
import { mountComponent, createMockSettingsStore } from "../helpers";
import WelcomeHero from "@/components/WelcomeHero.vue";

describe("WelcomeHero.vue", () => {
  it("renders the welcome title as the page heading", async () => {
    const wrapper = await mountComponent(WelcomeHero, {
      stores: { settings: createMockSettingsStore() },
    });
    const h1 = wrapper.find("h1");
    expect(h1.text()).toBe("welcome.title");
    expect(wrapper.find("section").attributes("aria-labelledby")).toBe(
      h1.attributes("id"),
    );
  });

  it("works before the settings are loaded", async () => {
    const wrapper = await mountComponent(WelcomeHero, {
      stores: { settings: { commonSettings: undefined } },
    });
    expect(wrapper.find("h1").exists()).toBe(true);
  });

  it("telHref strips spaces and punctuation from the dropzone phone number", async () => {
    const wrapper = await mountComponent(WelcomeHero, {
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.vm.telHref("0170 456 789")).toBe("0170456789");
    expect(wrapper.vm.telHref("+49 (0)170/456-789")).toBe("+490170456789");
    expect(wrapper.vm.telHref(undefined)).toBe("");
  });
});
