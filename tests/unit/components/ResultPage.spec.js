import { describe, it, expect } from "vitest";
import { mountComponent } from "../helpers";
import ResultPage from "@/components/ResultPage.vue";

describe("ResultPage.vue", () => {
  it("renders the title as the page heading with an icon per type", async () => {
    const wrapper = await mountComponent(ResultPage, {
      props: { type: "success", title: "Done" },
    });
    expect(wrapper.find("h1").text()).toBe("Done");
    expect(wrapper.findComponent({ name: "VIcon" }).props("icon")).toBe(
      "mdi-check-circle",
    );
    expect(wrapper.findComponent({ name: "VIcon" }).props("color")).toBe(
      "success",
    );
  });

  it("shows a labelled spinner while loading", async () => {
    const wrapper = await mountComponent(ResultPage, {
      props: { type: "loading", title: "Checking" },
    });
    const spinner = wrapper.findComponent({ name: "VProgressCircular" });
    expect(spinner.attributes("role")).toBe("status");
    expect(spinner.attributes("aria-label")).toBe("Checking");
    expect(wrapper.findComponent({ name: "VIcon" }).exists()).toBe(false);
  });

  it("announces errors as an alert", async () => {
    const wrapper = await mountComponent(ResultPage, {
      props: { type: "error", title: "Failed" },
      slots: { default: "Token invalid" },
    });
    const body = wrapper.find('[role="alert"]');
    expect(body.text()).toBe("Token invalid");
  });

  it("renders actions only when given", async () => {
    const without = await mountComponent(ResultPage, { props: { title: "x" } });
    expect(without.find(".ga-2").exists()).toBe(false);
    const withActions = await mountComponent(ResultPage, {
      props: { title: "x" },
      slots: { actions: '<a href="/">Home</a>' },
    });
    expect(withActions.find('a[href="/"]').exists()).toBe(true);
  });

  it("focuses the heading when the result arrives", async () => {
    const wrapper = await mountComponent(ResultPage, {
      props: { type: "loading", title: "Checking" },
      attachTo: document.body,
    });
    await wrapper.setProps({ type: "success", title: "Done" });
    await wrapper.vm.$nextTick();
    expect(document.activeElement).toBe(wrapper.find("h1").element);
    wrapper.unmount();
  });
});
