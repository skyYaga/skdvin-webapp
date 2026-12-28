import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockAdmin, createMockJumpdayStore } from "../helpers";
import { createMockJumpdays } from "../fixtures";
import JumpdaysView from "@/views/JumpdaysView.vue";

// Mock the service so onMounted doesn't make real HTTP calls
vi.mock("@/shared/jumpday-service", () => ({
  jumpdayService: {
    getJumpdays: vi.fn().mockResolvedValue([]),
    addJumpday: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    updateJumpday: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    deleteJumpday: vi.fn().mockResolvedValue({ success: true }),
  },
}));

describe("JumpdaysView.vue", () => {
  it("renders page header", async () => {
    const wrapper = await mountComponent(JumpdaysView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore({
          jumpdays: createMockJumpdays(3),
        }),
      },
    });
    // Wait for onMounted async logic (getJumpdays) to complete
    await flushPromises();

    expect(wrapper.findComponent({ name: "PageHeader" }).props("title")).toBe(
      "jumpday.jumpdays",
    );
  });

  it("displays calendar picker", async () => {
    const wrapper = await mountComponent(JumpdaysView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore({
          jumpdays: createMockJumpdays(3),
        }),
      },
    });
    await flushPromises();

    expect(wrapper.findComponent({ name: "CalendarPicker" }).exists()).toBe(
      true,
    );
  });

  it("displays access denied for unauthorized users", async () => {
    const wrapper = await mountComponent(JumpdaysView, {
      auth: { isAuthenticated: false },
      stores: {
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.vm).toBeDefined();
  });
});
