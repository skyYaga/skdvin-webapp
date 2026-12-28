import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockAdmin, createMockUsersStore } from "../../helpers";
import UserTable from "@/components/settings/UserTable.vue";

vi.mock("@/shared/user-service", () => ({
  userService: {
    getUsers: vi
      .fn()
      .mockResolvedValue({ success: true, payload: { users: [], total: 0 } }),
    getRoles: vi.fn().mockResolvedValue({ success: true, payload: [] }),
    updateUser: vi.fn().mockResolvedValue({ success: true }),
  },
}));

describe("UserTable.vue", () => {
  it("renders a data table", async () => {
    const wrapper = await mountComponent(UserTable, {
      auth: mockAdmin(),
      stores: { users: createMockUsersStore() },
    });
    expect(wrapper.html()).toContain("v-data-table");
  });

  it("headers include email column", async () => {
    const wrapper = await mountComponent(UserTable, {
      auth: mockAdmin(),
      stores: { users: createMockUsersStore() },
    });
    const emailHeader = wrapper.vm.headers.find((h) => h.key === "email");
    expect(emailHeader).toBeTruthy();
    expect(emailHeader.title).toBe("email.email");
  });

  it("opens dialog when editUser is called", async () => {
    const wrapper = await mountComponent(UserTable, {
      auth: mockAdmin(),
      stores: { users: createMockUsersStore() },
    });
    const user = { email: "test@example.com", roles: [] };
    wrapper.vm.editUser(user);
    expect(wrapper.vm.dialog).toBe(true);
  });

  it("sets currentUser when editUser is called", async () => {
    const wrapper = await mountComponent(UserTable, {
      auth: mockAdmin(),
      stores: { users: createMockUsersStore() },
    });
    const user = { email: "test@example.com", roles: [] };
    wrapper.vm.editUser(user);
    expect(wrapper.vm.currentUser.email).toBe("test@example.com");
  });
});
