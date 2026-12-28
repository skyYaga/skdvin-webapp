import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import SlotSelectionForm from "@/components/SlotSelectionForm.vue";

const defaultAppointment = () => ({
  tandem: 1,
  picOrVid: 0,
  picAndVid: 0,
  handcam: 0,
});

const defaultMaxBookable = () => ({
  tandem: 4,
  picOrVid: 2,
  picAndVid: 1,
  handcam: 1,
});

describe("SlotSelectionForm.vue", () => {
  it("renders tandem count selector", async () => {
    const wrapper = await mountComponent(SlotSelectionForm, {
      props: {
        appointment: defaultAppointment(),
        maxBookableSlots: defaultMaxBookable(),
      },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("tandem.tandems");
  });

  it("renders picOrVid selector", async () => {
    const wrapper = await mountComponent(SlotSelectionForm, {
      props: {
        appointment: defaultAppointment(),
        maxBookableSlots: defaultMaxBookable(),
      },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("picOrVid.picOrVid");
  });

  it("renders handcam selector", async () => {
    const wrapper = await mountComponent(SlotSelectionForm, {
      props: {
        appointment: defaultAppointment(),
        maxBookableSlots: defaultMaxBookable(),
      },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("handcam.handcam");
  });

  it("emits update-appointment when updateAppointment is called", async () => {
    const appointment = defaultAppointment();
    const wrapper = await mountComponent(SlotSelectionForm, {
      props: { appointment, maxBookableSlots: defaultMaxBookable() },
      auth: mockAdmin(),
    });
    wrapper.vm.updateAppointment("tandem", 2);
    expect(wrapper.emitted("update-appointment")).toBeTruthy();
    expect(wrapper.emitted("update-appointment")[0][0].tandem).toBe(2);
  });

  it("moreTandemThanVideoRule returns true when video count is valid", async () => {
    const wrapper = await mountComponent(SlotSelectionForm, {
      props: {
        appointment: defaultAppointment(),
        maxBookableSlots: defaultMaxBookable(),
      },
      auth: mockAdmin(),
    });
    const result = wrapper.vm.moreTandemThanVideoRule(0);
    expect(result).toBe(true);
  });

  it("moreTandemThanVideoRule returns error when video exceeds tandem", async () => {
    const appointment = { tandem: 1, picOrVid: 0, picAndVid: 0, handcam: 0 };
    const wrapper = await mountComponent(SlotSelectionForm, {
      props: { appointment, maxBookableSlots: defaultMaxBookable() },
      auth: mockAdmin(),
    });
    // passing value 2 which exceeds tandem count of 1
    const result = wrapper.vm.moreTandemThanVideoRule(2);
    expect(result).toBe("rules.moreVideoThanTandemBookings");
  });
});
