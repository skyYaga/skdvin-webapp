import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../../helpers";
import LanguageSettingsPanel from "@/components/settings/LanguageSettingsPanel.vue";

const defaultLanguageSettings = () => ({
  de: {
    dropzone: {
      name: "Skydive Test",
      email: "info@test.de",
      phone: "01234567890",
      mobile: "01234567890",
      priceListUrl: "https://example.com/prices",
      transportationAgreementUrl: "https://example.com/agreement",
    },
    homepageHintTitle: "",
    homepageHint: "",
    additionalReminderHint: "",
    faq: [],
  },
});

describe("LanguageSettingsPanel.vue", () => {
  it("renders language settings title", async () => {
    const wrapper = await mountComponent(LanguageSettingsPanel, {
      props: { languageSettings: defaultLanguageSettings() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("settings.language");
  });

  it("renders dropzone section", async () => {
    const wrapper = await mountComponent(LanguageSettingsPanel, {
      props: { languageSettings: defaultLanguageSettings() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("dropzone.dropzone");
  });

  it("renders FAQ section", async () => {
    const wrapper = await mountComponent(LanguageSettingsPanel, {
      props: { languageSettings: defaultLanguageSettings() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("faq.faq");
  });

  it("emits update-language-settings when updateLanguageSettings is called", async () => {
    const wrapper = await mountComponent(LanguageSettingsPanel, {
      props: { languageSettings: defaultLanguageSettings() },
      auth: mockAdmin(),
    });
    wrapper.vm.updateLanguageSettings();
    expect(wrapper.emitted("update-language-settings")).toBeTruthy();
  });

  it("addFaq adds an entry to the faq array", async () => {
    const settings = defaultLanguageSettings();
    const wrapper = await mountComponent(LanguageSettingsPanel, {
      props: { languageSettings: settings },
      auth: mockAdmin(),
    });
    const faqBefore = wrapper.vm.tmpLanguageSettings.de.faq.length;
    wrapper.vm.addFaq(wrapper.vm.tmpLanguageSettings.de.faq);
    expect(wrapper.vm.tmpLanguageSettings.de.faq.length).toBe(faqBefore + 1);
  });

  it("deleteFaq removes an entry from the faq array", async () => {
    const settings = {
      de: {
        ...defaultLanguageSettings().de,
        faq: [{ id: 1, question: "Q1", answer: "A1" }],
      },
    };
    const wrapper = await mountComponent(LanguageSettingsPanel, {
      props: { languageSettings: settings },
      auth: mockAdmin(),
    });
    wrapper.vm.deleteFaq(wrapper.vm.tmpLanguageSettings.de.faq, 0);
    expect(wrapper.vm.tmpLanguageSettings.de.faq.length).toBe(0);
  });
});
