import { describe, it, expect } from "vitest";
import { mountComponent } from "../helpers";
import PageHeader from "@/components/PageHeader.vue";
import LoadingState from "@/components/LoadingState.vue";

describe("PageHeader.vue", () => {
  it("renders the page title as h1 with the shared style", async () => {
    const wrapper = await mountComponent(PageHeader, {
      props: { title: "Termine" },
    });
    const h1 = wrapper.find("h1");
    expect(h1.text()).toBe("Termine");
    expect(h1.classes()).toContain("text-headline-large");
  });

  it("shows subtitle and actions only when given", async () => {
    const plain = await mountComponent(PageHeader, { props: { title: "x" } });
    expect(plain.find("p").exists()).toBe(false);
    const full = await mountComponent(PageHeader, {
      props: { title: "x", subtitle: "sub" },
      slots: { actions: "<button>Add</button>" },
    });
    expect(full.find("p").text()).toBe("sub");
    expect(full.find("button").text()).toBe("Add");
  });
});

describe("LoadingState.vue", () => {
  it("announces the message as status", async () => {
    const wrapper = await mountComponent(LoadingState, {
      props: { message: "Lade Sprungtage" },
    });
    expect(wrapper.attributes("role")).toBe("status");
    expect(wrapper.text()).toContain("Lade Sprungtage");
  });

  it("falls back to a generic loading text and shows a skeleton on request", async () => {
    const wrapper = await mountComponent(LoadingState, {
      props: { skeleton: "card" },
    });
    expect(wrapper.text()).toContain("loading");
    expect(
      wrapper.findComponent({ name: "VSkeletonLoader" }).props("type"),
    ).toBe("card");
  });
});
