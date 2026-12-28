import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  createMockTandemmasterStore,
} from "../helpers";
import { createMockTandemmasters } from "../fixtures";
import TandemmasterList from "@/components/TandemmasterList.vue";

vi.mock("@/shared/tandemmaster-service", () => ({
  tandemmasterService: {
    addTandemmaster: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    updateTandemmaster: vi
      .fn()
      .mockResolvedValue({ success: true, payload: {} }),
    deleteTandemmaster: vi.fn().mockResolvedValue({ success: true }),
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

describe("TandemmasterList.vue", () => {
  it("renders data table", async () => {
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: [], loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    expect(wrapper.html()).toContain("v-data-table");
  });

  it('formTitle is "add" label by default', async () => {
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: [], loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    expect(wrapper.vm.formTitle).toBe("tandemmaster.add");
  });

  it("formTitle returns edit label when editedIndex >= 0", async () => {
    const tandemmasters = createMockTandemmasters(1);
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: tandemmasters, loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore({ tandemmasters }) },
    });
    wrapper.vm.editedIndex = 0;
    expect(wrapper.vm.formTitle).toBe("tandemmaster.edit");
  });

  it("emits handle-assign-click when assignTandemmaster is called", async () => {
    const tandemmasters = createMockTandemmasters(1);
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: tandemmasters, loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore({ tandemmasters }) },
    });
    wrapper.vm.assignTandemmaster(tandemmasters[0]);
    expect(wrapper.emitted("handle-assign-click")).toBeTruthy();
    expect(wrapper.emitted("handle-assign-click")[0][0]).toBe(tandemmasters[0]);
  });

  it("opens dialog when editTandemmaster is called", async () => {
    const tandemmasters = createMockTandemmasters(1);
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: tandemmasters, loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore({ tandemmasters }) },
    });
    wrapper.vm.editTandemmaster(tandemmasters[0]);
    expect(wrapper.vm.dialog).toBe(true);
  });

  it("close() resets editedIndex to -1 after timeout", async () => {
    vi.useFakeTimers();
    const tandemmasters = createMockTandemmasters(1);
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: tandemmasters, loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore({ tandemmasters }) },
    });
    wrapper.vm.editedIndex = 0;
    wrapper.vm.close();
    vi.advanceTimersByTime(300);
    await flushPromises();
    expect(wrapper.vm.editedIndex).toBe(-1);
    vi.useRealTimers();
  });

  it("does not call addTandemmaster when form validation fails", async () => {
    const { tandemmasterService } =
      await import("@/shared/tandemmaster-service");
    tandemmasterService.addTandemmaster.mockClear();
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: [], loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    // form is inside a closed dialog; set ref directly to simulate invalid form
    wrapper.vm.form = { validate: vi.fn().mockResolvedValue({ valid: false }) };
    await wrapper.vm.saveTandemmaster();
    expect(tandemmasterService.addTandemmaster).not.toHaveBeenCalled();
  });

  it("does not call updateTandemmaster when form validation fails", async () => {
    const { tandemmasterService } =
      await import("@/shared/tandemmaster-service");
    tandemmasterService.updateTandemmaster.mockClear();
    const wrapper = await mountComponent(TandemmasterList, {
      props: { tandemmaster: [], loading: false },
      auth: mockAdmin(),
      stores: { tandemmaster: createMockTandemmasterStore() },
    });
    wrapper.vm.form = { validate: vi.fn().mockResolvedValue({ valid: false }) };
    await wrapper.vm.updateTandemmaster();
    expect(tandemmasterService.updateTandemmaster).not.toHaveBeenCalled();
  });
});
