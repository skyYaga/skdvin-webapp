import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import { useNotify } from "@/composables/useNotify";
import JumpdayTable from "@/components/JumpdayTable.vue";

const defaultSlot = (overrides = {}) => ({
  time: "10:00",
  tandemTotal: 4,
  tandemBooked: 1,
  tandemAvailable: 3,
  picOrVidTotal: 2,
  picOrVidBooked: 0,
  picOrVidAvailable: 2,
  picAndVidTotal: 1,
  picAndVidBooked: 0,
  picAndVidAvailable: 1,
  handcamTotal: 1,
  handcamBooked: 0,
  handcamAvailable: 1,
  ...overrides,
});

const jumpingJumpday = (slots = []) => ({
  jumping: true,
  slots: slots.length ? slots : [defaultSlot()],
});

describe("JumpdayTable.vue", () => {
  it("renders slot cards when jumping is true", async () => {
    const wrapper = await mountComponent(JumpdayTable, {
      props: { jumpday: jumpingJumpday() },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("10:00");
  });

  it("does not render content when jumping is false", async () => {
    const wrapper = await mountComponent(JumpdayTable, {
      props: { jumpday: { jumping: false, slots: [defaultSlot()] } },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).not.toContain("10:00");
  });

  it("emits update-jumpday when deleteSlot is called", async () => {
    const slot = defaultSlot({ tandemBooked: 0 });
    const wrapper = await mountComponent(JumpdayTable, {
      props: { jumpday: jumpingJumpday([slot]) },
      auth: mockAdmin(),
    });
    wrapper.vm.deleteSlot(slot);
    expect(wrapper.emitted("update-jumpday")).toBeTruthy();
    const updatedJumpday = wrapper.emitted("update-jumpday")[0][0];
    expect(updatedJumpday.slots).toHaveLength(0);
  });

  it("removing a slot offers an undo that restores it", async () => {
    const slot = defaultSlot({ tandemBooked: 0 });
    const jumpday = jumpingJumpday([slot]);
    const wrapper = await mountComponent(JumpdayTable, {
      props: { jumpday },
      auth: mockAdmin(),
    });
    wrapper.vm.deleteSlot(slot);
    const notify = useNotify();
    expect(notify.state).toMatchObject({
      show: true,
      color: "info",
      text: "slotRemoved",
    });
    expect(notify.state.action.label).toBe("undo");
    notify.runAction();
    const restored = wrapper.emitted("update-jumpday")[1][0];
    expect(restored.slots.map((s) => s.time)).toEqual(["10:00"]);
  });

  it("calculateItems returns array starting from minCount", async () => {
    const wrapper = await mountComponent(JumpdayTable, {
      props: { jumpday: jumpingJumpday() },
      auth: mockAdmin(),
    });
    const items = wrapper.vm.calculateItems(3);
    expect(items[0]).toBe(3);
    expect(items).not.toContain(2);
  });

  it("calculateItemsZero includes 0 when minCount is 0", async () => {
    const wrapper = await mountComponent(JumpdayTable, {
      props: { jumpday: jumpingJumpday() },
      auth: mockAdmin(),
    });
    const items = wrapper.vm.calculateItemsZero(0);
    expect(items).toContain(0);
  });

  it("lessVideoThanTandemRule returns true when valid", async () => {
    const wrapper = await mountComponent(JumpdayTable, {
      props: { jumpday: jumpingJumpday() },
      auth: mockAdmin(),
    });
    const slot = defaultSlot();
    const result = wrapper.vm.lessVideoThanTandemRule(slot);
    expect(result).toBe(true);
  });
});
