import { describe, it, expect } from "vitest";
import {
  mountComponent,
  mockAuthenticatedUser,
  createMockSettingsStore,
} from "../helpers";
import FaqView from "@/views/FaqView.vue";

describe("FaqView.vue", () => {
  it("renders faq heading", async () => {
    const wrapper = await mountComponent(FaqView, {
      auth: mockAuthenticatedUser(),
      stores: { settings: createMockSettingsStore() },
    });
    expect(wrapper.html()).toContain("faq.faq");
  });

  it("renders FAQ entries from the store", async () => {
    const faq = [
      { id: 1, question: "What is skydiving?", answer: "Jumping from planes." },
      { id: 2, question: "Is it safe?", answer: "Yes, with training." },
    ];
    const wrapper = await mountComponent(FaqView, {
      auth: mockAuthenticatedUser(),
      stores: {
        // faqGetter reads from commonSettings.faq in the store
        settings: createMockSettingsStore({ commonSettings: { faq } }),
      },
    });
    expect(wrapper.html()).toContain("What is skydiving?");
    expect(wrapper.html()).toContain("Is it safe?");
  });

  it("renders no entries when faq is empty", async () => {
    const wrapper = await mountComponent(FaqView, {
      auth: mockAuthenticatedUser(),
      stores: {
        settings: createMockSettingsStore({ commonSettings: { faq: [] } }),
      },
    });
    // No expansion panels rendered when faq is empty
    expect(wrapper.html()).not.toContain("v-expansion-panel-title");
  });
});
