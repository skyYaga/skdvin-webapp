import { describe, it, expect, vi } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import EditVideoflyer from "@/components/EditVideoflyer.vue";

const defaultVideoflyer = () => ({
  firstName: "Max",
  lastName: "Mustermann",
  email: "max@example.com",
  tel: "01234567890",
  picAndVid: false,
  favorite: false,
});

describe("EditVideoflyer.vue", () => {
  it("renders firstName field", async () => {
    const wrapper = await mountComponent(EditVideoflyer, {
      props: { videoflyer: defaultVideoflyer() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("firstName");
  });

  it("renders lastName field", async () => {
    const wrapper = await mountComponent(EditVideoflyer, {
      props: { videoflyer: defaultVideoflyer() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("lastName");
  });

  it("renders email field", async () => {
    const wrapper = await mountComponent(EditVideoflyer, {
      props: { videoflyer: defaultVideoflyer() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("email.email");
  });

  it("renders picAndVid checkbox", async () => {
    const wrapper = await mountComponent(EditVideoflyer, {
      props: { videoflyer: defaultVideoflyer() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("picAndVid.picAndVid");
  });

  it("emits update-videoflyer when updateVideoflyer is called", async () => {
    const wrapper = await mountComponent(EditVideoflyer, {
      props: { videoflyer: defaultVideoflyer() },
      auth: mockAdmin(),
    });
    wrapper.vm.updateVideoflyer();
    expect(wrapper.emitted("update-videoflyer")).toBeTruthy();
  });

  it("syncs tmpVideoflyer when videoflyer prop changes", async () => {
    const videoflyer = defaultVideoflyer();
    const wrapper = await mountComponent(EditVideoflyer, {
      props: { videoflyer },
      auth: mockAdmin(),
    });
    await wrapper.setProps({
      videoflyer: { ...videoflyer, firstName: "Updated" },
    });
    expect(wrapper.vm.tmpVideoflyer.firstName).toBe("Updated");
  });

  it("binds name validation rules as an array to the name fields", async () => {
    const wrapper = await mountComponent(EditVideoflyer, {
      props: { videoflyer: defaultVideoflyer() },
      auth: mockAdmin(),
    });
    const [firstName, lastName] = wrapper.findAllComponents({
      name: "VTextField",
    });
    for (const field of [firstName, lastName]) {
      const rules = field.props("rules");
      expect(Array.isArray(rules)).toBe(true);
      expect(rules.length).toBeGreaterThan(0);
      expect(rules.every((r) => typeof r === "function")).toBe(true);
      // empty name must fail validation
      expect(rules.some((r) => r("") !== true)).toBe(true);
    }
  });
});
