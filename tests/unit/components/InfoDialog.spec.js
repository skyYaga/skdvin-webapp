import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin, createMockSettingsStore } from "../helpers";
import InfoDialog from "@/components/InfoDialog.vue";

describe("InfoDialog.vue", () => {
  it("renders a dialog element", async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Test Heading", text: "Test text" },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.html()).toContain("v-dialog");
  });

  it("sanitizedText returns sanitized HTML", async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Test", text: "<b>Bold</b><script>alert(1)</script>" },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.vm.sanitizedText).toContain("<b>Bold</b>");
    expect(wrapper.vm.sanitizedText).not.toContain("<script>");
  });

  it("pricelist returns empty string when commonSettings has no dropzone", async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Test", text: "" },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore({ commonSettings: {} }) },
    });
    expect(wrapper.vm.pricelist).toBe("");
  });

  it("dialog starts closed", async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Test", text: "" },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.vm.dialog).toBe(false);
  });

  it("links the price list as a button that opens in a new tab", async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Test", text: "" },
      stores: {
        settings: createMockSettingsStore({
          commonSettings: {
            dropzone: { priceListUrl: "https://dz.example/prices" },
          },
        }),
      },
    });
    const link = wrapper
      .findAllComponents({ name: "VBtn" })
      .find((b) => b.classes("pricelist-link"));
    expect(link.props()).toMatchObject({
      href: "https://dz.example/prices",
      appendIcon: "mdi-open-in-new",
    });
    expect(link.attributes()).toMatchObject({
      target: "_blank",
      rel: "noopener noreferrer",
    });
    expect(wrapper.html()).toContain("pricelist.hint");
  });

  it("shows no price list hint or link without a price list URL", async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Test", text: "" },
      stores: { settings: createMockSettingsStore({ commonSettings: {} }) },
    });
    expect(
      wrapper
        .findAllComponents({ name: "VBtn" })
        .some((b) => b.classes("pricelist-link")),
    ).toBe(false);
    expect(wrapper.html()).not.toContain("pricelist.hint");
  });

  it("has a named close button and a heading", async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Video", text: "" },
      stores: { settings: createMockSettingsStore() },
      stubs: {
        "v-card-item": {
          template:
            '<div><slot name="prepend" /><slot /><slot name="append" /></div>',
        },
      },
    });
    const close = wrapper
      .findAllComponents({ name: "VBtn" })
      .find((b) => b.props("icon") === "mdi-close");
    expect(close.attributes("aria-label")).toBe("a11y.close");
    await close.trigger("click");
    expect(wrapper.vm.dialog).toBe(false);
    expect(wrapper.findComponent({ name: "VCardTitle" }).props("tag")).toBe(
      "h2",
    );
  });

  it("opens from a focusable button with an accessible name", async () => {
    const vDialogStub = {
      template: '<div><slot name="activator" :props="{}" /></div>',
    };
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: "Handcam", text: "x" },
      stores: { settings: createMockSettingsStore() },
      stubs: { "v-dialog": vDialogStub },
    });
    const btn = wrapper.findComponent({ name: "VBtn" });
    expect(btn.props("icon")).toBe("mdi-information-outline");
    expect(btn.attributes("aria-label")).toBe("a11y.moreInfo");
    expect(wrapper.findComponent({ name: "VIcon" }).exists()).toBe(false);
  });
});
