import { describe, it, expect, vi } from "vitest";
import { mountComponent, mockAdmin, createMockUsersStore } from "../helpers";
import UserSettings from "@/views/UserSettings.vue";

vi.mock("@/shared/user-service", () => ({
  userService: {
    getUsers: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { users: [], total: 0 } }),
    getRoles: vi.fn().mockResolvedValue({ success: true, payload: [] }),
    updateUser: vi.fn().mockResolvedValue({ success: true }),
  },
}));

describe("UserSettings.vue", () => {
  it("renders users heading", async () => {
    const wrapper = await mountComponent(UserSettings, {
      auth: mockAdmin(),
      stores: { users: createMockUsersStore() },
    });
    expect(wrapper.html()).toContain("users");
  });

  it("renders UserTable component", async () => {
    const wrapper = await mountComponent(UserSettings, {
      auth: mockAdmin(),
      stores: { users: createMockUsersStore() },
    });
    expect(wrapper.findComponent({ name: "UserTable" }).exists()).toBe(true);
  });
});
