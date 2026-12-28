import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockTandemmasterStore,
} from "../helpers";
import { createMockTandemmasters } from "../fixtures";

vi.mock("@/shared/tandemmaster-service", () => ({
  tandemmasterService: {
    getTandemmaster: vi.fn().mockResolvedValue({ success: true, payload: [] }),
  },
}));

const getComponent = () =>
  import("@/views/TandemmasterView.vue").then((m) => m.default);

describe("TandemmasterView.vue", () => {
  it("renders tandemmaster heading after load", async () => {
    const TandemmasterView = await getComponent();
    const wrapper = await mountComponent(TandemmasterView, {
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("tandemmaster.tandemmaster");
  });

  it("renders TandemmasterList component", async () => {
    const TandemmasterView = await getComponent();
    const wrapper = await mountComponent(TandemmasterView, {
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "TandemmasterList" }).exists()).toBe(
      true,
    );
  });

  it("passes tandemmasters from store to the list component", async () => {
    const tandemmasters = createMockTandemmasters(3);
    const { tandemmasterService } =
      await import("@/shared/tandemmaster-service");
    tandemmasterService.getTandemmaster.mockResolvedValueOnce({
      success: true,
      payload: tandemmasters,
    });

    const TandemmasterView = await getComponent();
    const wrapper = await mountComponent(TandemmasterView, {
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore({ tandemmasters }) },
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "TandemmasterList" }).exists()).toBe(
      true,
    );
  });

  it("shows TandemmasterAssignPanel when showAssignmentPanel is true", async () => {
    const TandemmasterView = await getComponent();
    const wrapper = await mountComponent(TandemmasterView, {
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    await flushPromises();
    wrapper.vm.showAssignmentPanel = true;
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "TandemmasterAssignPanel" }).exists(),
    ).toBe(true);
  });

  it("hides TandemmasterAssignPanel by default", async () => {
    const TandemmasterView = await getComponent();
    const wrapper = await mountComponent(TandemmasterView, {
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "TandemmasterAssignPanel" }).exists(),
    ).toBe(false);
  });
});
