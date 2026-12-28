import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockVideoflyerStore,
} from "../helpers";
import { createMockVideoflyers } from "../fixtures";
import VideoflyerList from "@/components/VideoflyerList.vue";

vi.mock("@/shared/videoflyer-service", () => ({
  videoflyerService: {
    addVideoflyer: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    updateVideoflyer: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    deleteVideoflyer: vi.fn().mockResolvedValue({ success: true }),
  },
}));

const invalidFormStub = {
  template: "<form><slot /></form>",
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
};

describe("VideoflyerList.vue", () => {
  it("renders data table", async () => {
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: [], loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    expect(wrapper.html()).toContain("v-data-table");
  });

  it('formTitle is "add" label by default', async () => {
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: [], loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    expect(wrapper.vm.formTitle).toBe("videoflyer.add");
  });

  it("formTitle returns edit label when an item is being edited", async () => {
    const videoflyers = createMockVideoflyers(1);
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: videoflyers, loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore({ videoflyers }) },
    });
    wrapper.vm.editedIndex = 0;
    expect(wrapper.vm.formTitle).toBe("videoflyer.edit");
  });

  it("emits handle-assign-click when assignVideoflyer is called", async () => {
    const videoflyers = createMockVideoflyers(1);
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: videoflyers, loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore({ videoflyers }) },
    });
    wrapper.vm.assignVideoflyer(videoflyers[0]);
    expect(wrapper.emitted("handle-assign-click")).toBeTruthy();
    expect(wrapper.emitted("handle-assign-click")[0][0]).toBe(videoflyers[0]);
  });

  it("opens dialog when editVideoflyer is called", async () => {
    const videoflyers = createMockVideoflyers(1);
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: videoflyers, loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore({ videoflyers }) },
    });
    wrapper.vm.editVideoflyer(videoflyers[0]);
    expect(wrapper.vm.dialog).toBe(true);
  });

  it("close() resets editedIndex to -1 after timeout", async () => {
    vi.useFakeTimers();
    const videoflyers = createMockVideoflyers(1);
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: videoflyers, loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore({ videoflyers }) },
    });
    wrapper.vm.editedIndex = 0;
    wrapper.vm.close();
    vi.advanceTimersByTime(300);
    await flushPromises();
    expect(wrapper.vm.editedIndex).toBe(-1);
    vi.useRealTimers();
  });

  it("does not call addVideoflyer when form validation fails", async () => {
    const { videoflyerService } = await import("@/shared/videoflyer-service");
    videoflyerService.addVideoflyer.mockClear();
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: [], loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    // form is inside a closed dialog; set ref directly to simulate invalid form
    wrapper.vm.form = { validate: vi.fn().mockResolvedValue({ valid: false }) };
    await wrapper.vm.saveVideoflyer();
    expect(videoflyerService.addVideoflyer).not.toHaveBeenCalled();
  });

  it("does not call updateVideoflyer when form validation fails", async () => {
    const { videoflyerService } = await import("@/shared/videoflyer-service");
    videoflyerService.updateVideoflyer.mockClear();
    const wrapper = await mountComponent(VideoflyerList, {
      props: { videoflyer: [], loading: false },
      auth: mockAdmin(),
      stores: { videoflyer: createMockVideoflyerStore() },
    });
    wrapper.vm.form = { validate: vi.fn().mockResolvedValue({ valid: false }) };
    await wrapper.vm.updateVideoflyer();
    expect(videoflyerService.updateVideoflyer).not.toHaveBeenCalled();
  });
});
