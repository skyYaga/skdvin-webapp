import { describe, it, expect } from "vitest";
import {
  mountComponent,
  mockAdmin,
  createMockAppointmentsStore,
  createMockSettingsStore,
} from "../helpers";
import LocaleChanger from "@/components/LocaleChanger.vue";

// v-menu is stubbed so its activator and content both render
const vMenuStub = {
  props: ["modelValue"],
  template:
    '<div><slot name="activator" :props="{ \'aria-expanded\': String(!!modelValue) }" /><slot /></div>',
};

const mountChanger = (opts = {}) =>
  mountComponent(LocaleChanger, {
    auth: mockAdmin(),
    stores: {
      appointments: createMockAppointmentsStore(),
      settings: createMockSettingsStore(),
    },
    stubs: { "v-menu": vMenuStub },
    ...opts,
  });

describe("LocaleChanger.vue", () => {
  it("uses a Vuetify menu with a real button as activator (keyboard accessible)", async () => {
    const wrapper = await mountChanger();
    const btn = wrapper.findComponent({ name: "VBtn" });
    expect(btn.exists()).toBe(true);
    expect(btn.props("prependIcon")).toBe("mdi-translate");
    // the visible language name is the accessible name
    expect(btn.text()).toBe("Deutsch");
  });

  it("menu starts closed", async () => {
    const wrapper = await mountChanger();
    expect(wrapper.vm.menuOpen).toBe(false);
  });

  it("offers only the other languages, each tagged with its lang", async () => {
    const wrapper = await mountChanger();
    const items = wrapper.findAllComponents({ name: "VListItem" });
    expect(items.map((i) => i.attributes("lang"))).toEqual(["en"]);
    expect(items[0].attributes("role")).toBe("menuitem");
    expect(wrapper.findComponent({ name: "VList" }).attributes("role")).toBe(
      "menu",
    );
    expect(items[0].text()).toBe("English");
  });

  it("longLang returns Deutsch for de locale", async () => {
    const wrapper = await mountChanger();
    expect(wrapper.vm.longLang("de")).toBe("Deutsch");
  });

  it("longLang returns English for en locale", async () => {
    const wrapper = await mountChanger();
    expect(wrapper.vm.longLang("en")).toBe("English");
  });
});
