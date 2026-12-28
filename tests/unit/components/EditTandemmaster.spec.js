import { describe, it, expect, vi } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import EditTandemmaster from "@/components/EditTandemmaster.vue";

const defaultTandemmaster = () => ({
  firstName: "Max",
  lastName: "Mustermann",
  email: "max@example.com",
  tel: "01234567890",
  handcam: false,
  favorite: false,
});

describe("EditTandemmaster.vue", () => {
  it("renders firstName field", async () => {
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster: defaultTandemmaster() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("firstName");
  });

  it("renders lastName field", async () => {
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster: defaultTandemmaster() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("lastName");
  });

  it("renders email field", async () => {
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster: defaultTandemmaster() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("email.email");
  });

  it("renders tel field", async () => {
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster: defaultTandemmaster() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("tel");
  });

  it("renders handcam checkbox", async () => {
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster: defaultTandemmaster() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("handcam.handcam");
  });

  it("emits update-tandemmaster when updateTandemmaster is called", async () => {
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster: defaultTandemmaster() },
      auth: mockAdmin(),
    });
    wrapper.vm.updateTandemmaster();
    expect(wrapper.emitted("update-tandemmaster")).toBeTruthy();
  });

  it("syncs tmpTandemmaster when tandemmaster prop changes", async () => {
    const tandemmaster = defaultTandemmaster();
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster },
      auth: mockAdmin(),
    });
    await wrapper.setProps({
      tandemmaster: { ...tandemmaster, firstName: "Updated" },
    });
    expect(wrapper.vm.tmpTandemmaster.firstName).toBe("Updated");
  });

  it("binds name validation rules as an array to the name fields", async () => {
    const wrapper = await mountComponent(EditTandemmaster, {
      props: { tandemmaster: defaultTandemmaster() },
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
