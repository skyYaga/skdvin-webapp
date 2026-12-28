import { describe, it, expect, vi } from "vitest";
import { DateTime } from "luxon";
import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockAdmin, mockAuthenticatedUser } from "../helpers";
import JumperDetailsForm from "@/components/JumperDetailsForm.vue";

const mockJumper = {
  firstName: "Jane",
  lastName: "Doe",
  dateOfBirth: "1990-05-15",
  weight: 70,
};

describe("JumperDetailsForm.vue", () => {
  it("renders the translated jumper heading", async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
    });
    // messages are empty in unit tests, so the key is rendered; the
    // translated text ("Springer*in 1" / "Jumper 1") is checked in e2e
    expect(wrapper.find("h3").text()).toBe("jumperHeading");
  });

  it("isAdmin is true for admin users", async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
      auth: mockAdmin(),
    });
    expect(wrapper.vm.isAdmin).toBe(true);
  });

  it("isAdmin is false for regular users", async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
      auth: mockAuthenticatedUser(),
    });
    expect(wrapper.vm.isAdmin).toBe(false);
  });

  it("populates jumper data from bookedJumper prop on mount", async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: mockJumper },
    });
    await flushPromises();
    expect(wrapper.vm.jumper.firstName).toBe("Jane");
    expect(wrapper.vm.jumper.lastName).toBe("Doe");
    expect(wrapper.vm.jumper.weight).toBe(70);
  });

  it("a new jumper starts with empty fields, not undefined", async () => {
    // replacing "" with undefined after mount counts as input for Vuetify
    // and showed "required" errors before the user typed anything
    for (const bookedJumper of [undefined, {}]) {
      const wrapper = await mountComponent(JumperDetailsForm, {
        props: { jumperNum: 1, bookedJumper },
      });
      await flushPromises();
      const names = wrapper
        .findAllComponents({ name: "VTextField" })
        .filter((f) =>
          ["firstName", "lastName", "dateOfBirth"].includes(f.props("label")),
        );
      expect(names.map((f) => f.props("modelValue"))).toEqual(["", "", ""]);
    }
  });

  it("keeps typed values when the parent passes an empty jumper again", async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1 },
    });
    wrapper.vm.jumper.firstName = "Max";
    await wrapper.setProps({ bookedJumper: {} });
    expect(wrapper.vm.jumper.firstName).toBe("Max");
    await wrapper.setProps({ bookedJumper: { firstName: "Jane" } });
    expect(wrapper.vm.jumper).toMatchObject({
      firstName: "Jane",
      lastName: "",
    });
  });

  it("getJumper returns current jumper data", async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: mockJumper },
    });
    await flushPromises();
    const jumper = wrapper.vm.getJumper();
    expect(jumper.firstName).toBe("Jane");
    expect(jumper.weight).toBe(70);
  });

  it("renders a labelled remove button in the text field append slot for admin users", async () => {
    // The v-icon lives inside:
    //   v-menu > #activator scoped slot > v-text-field > #append slot
    // Shallow-stubbed v-menu doesn't render named/scoped slots — stub it to
    // render its #activator slot.
    // v-text-field is stubbed to only render the Vuetify 3 'append' slot
    // (not the removed 'append-outer' slot from Vuetify 2).
    const vMenuStub = {
      template: '<div><slot name="activator" :props="{}" /></div>',
    };
    const vTextFieldStub = { template: '<div><slot name="append" /></div>' };
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
      auth: mockAdmin(),
      stubs: { "v-menu": vMenuStub, "v-text-field": vTextFieldStub },
    });
    // a real, focusable button with an accessible name (not a bare v-icon)
    const remove = wrapper.findComponent({ name: "VBtn" });
    expect(remove.exists()).toBe(true);
    expect(remove.attributes("aria-label")).toBe("a11y.removeJumper");
  });

  it("emits on-remove-jumper with jumper number when removeJumper is called", async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 3, bookedJumper: {} },
    });
    wrapper.vm.removeJumper();
    expect(wrapper.emitted("on-remove-jumper")).toBeTruthy();
    expect(wrapper.emitted("on-remove-jumper")[0][0]).toBe(3);
  });

  describe("date of birth", () => {
    const dobField = async () => {
      const wrapper = await mountComponent(JumperDetailsForm, {
        props: { jumperNum: 1, bookedJumper: {} },
      });
      const field = wrapper
        .findAllComponents({ name: "VTextField" })
        .find((f) => f.props("label") === "dateOfBirth");
      return { wrapper, field };
    };
    const firstError = (field, value) => {
      for (const rule of field.props("rules")) {
        const r = rule(value);
        if (r !== true) return r;
      }
      return true;
    };
    const yearsAgo = (years, days = 0) =>
      DateTime.now().minus({ years, days }).toISODate();

    it("is a typed date input, not a picker", async () => {
      const { wrapper, field } = await dobField();
      expect(field.props("type")).toBe("date");
      expect(field.attributes("autocomplete")).toBe("bday");
      expect(wrapper.findComponent({ name: "VDatePicker" }).exists()).toBe(
        false,
      );
    });

    it("limits the input to 1920 up to 14 years ago", async () => {
      const { field } = await dobField();
      expect(field.attributes("min")).toBe("1920-01-01");
      expect(field.attributes("max")).toBe(yearsAgo(14));
    });

    it("requires a value", async () => {
      const { field } = await dobField();
      expect(firstError(field, "")).toBe("rules.dateOfBirthNeeded");
    });

    it("rejects invalid, too old and future dates", async () => {
      const { field } = await dobField();
      expect(firstError(field, "1990-02-30")).toBe("rules.dateOfBirthInvalid");
      expect(firstError(field, "1900-01-01")).toBe("rules.dateOfBirthInvalid");
      expect(
        firstError(field, DateTime.now().plus({ days: 1 }).toISODate()),
      ).toBe("rules.dateOfBirthInvalid");
    });

    it("requires a minimum age of 14", async () => {
      const { field } = await dobField();
      expect(firstError(field, yearsAgo(14, -1))).toBe("rules.minAge14");
      expect(firstError(field, yearsAgo(14))).toBe(true);
      expect(firstError(field, "1990-05-15")).toBe(true);
    });

    it("shows the minors hint for 14 to 17 year olds only", async () => {
      const { wrapper } = await dobField();
      wrapper.vm.jumper.dateOfBirth = yearsAgo(16);
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.isMinor).toBe(true);
      wrapper.vm.jumper.dateOfBirth = yearsAgo(18);
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.isMinor).toBe(false);
    });
  });
});
