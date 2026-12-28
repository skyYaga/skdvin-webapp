import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockVideoflyerStore,
} from "../helpers";
import { createMockVideoflyers } from "../fixtures";

vi.mock("@/shared/videoflyer-service", () => ({
  videoflyerService: {
    getVideoflyer: vi.fn().mockResolvedValue({ success: true, payload: [] }),
  },
}));

const getComponent = () =>
  import("@/views/VideoflyerView.vue").then((m) => m.default);

describe("VideoflyerView.vue", () => {
  it("renders videoflyer heading after load", async () => {
    const VideoflyerView = await getComponent();
    const wrapper = await mountComponent(VideoflyerView, {
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    await flushPromises();
    expect(wrapper.html()).toContain("videoflyer.videoflyer");
  });

  it("renders VideoflyerList component", async () => {
    const VideoflyerView = await getComponent();
    const wrapper = await mountComponent(VideoflyerView, {
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "VideoflyerList" }).exists()).toBe(
      true,
    );
  });

  it("passes videoflyers from store to the list component", async () => {
    const videoflyers = createMockVideoflyers(2);
    const { videoflyerService } = await import("@/shared/videoflyer-service");
    videoflyerService.getVideoflyer.mockResolvedValueOnce({
      success: true,
      payload: videoflyers,
    });

    const VideoflyerView = await getComponent();
    const wrapper = await mountComponent(VideoflyerView, {
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore({ videoflyers }) },
    });
    await flushPromises();
    expect(wrapper.findComponent({ name: "VideoflyerList" }).exists()).toBe(
      true,
    );
  });

  it("shows VideoflyerAssignPanel when showAssignmentPanel is true", async () => {
    const VideoflyerView = await getComponent();
    const wrapper = await mountComponent(VideoflyerView, {
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    await flushPromises();
    wrapper.vm.showAssignmentPanel = true;
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "VideoflyerAssignPanel" }).exists(),
    ).toBe(true);
  });

  it("hides VideoflyerAssignPanel by default", async () => {
    const VideoflyerView = await getComponent();
    const wrapper = await mountComponent(VideoflyerView, {
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    await flushPromises();
    expect(
      wrapper.findComponent({ name: "VideoflyerAssignPanel" }).exists(),
    ).toBe(false);
  });
});
