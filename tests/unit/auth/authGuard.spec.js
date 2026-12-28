import { describe, it, expect, vi, beforeEach } from "vitest";
import { ref, nextTick } from "vue";

const auth = {
  isLoading: ref(false),
  isAuthenticated: ref(false),
  loginWithRedirect: vi.fn(),
};

vi.mock("@/auth/index", () => ({ getInstance: () => auth }));

const { authGuard } = await import("@/auth/authGuard");
const to = { fullPath: "/de/appointments" };

describe("authGuard", () => {
  beforeEach(() => {
    auth.isLoading.value = false;
    auth.isAuthenticated.value = false;
    auth.loginWithRedirect.mockClear();
  });

  it("allows authenticated users", () => {
    auth.isAuthenticated.value = true;
    expect(authGuard(to)).toBe(true);
  });

  it("redirects anonymous users to login with the target path", () => {
    expect(authGuard(to)).toBe(false);
    expect(auth.loginWithRedirect).toHaveBeenCalledWith({
      appState: { target: "/de/appointments" },
    });
  });

  it("waits for Auth0 to finish loading, then allows authenticated users", async () => {
    auth.isLoading.value = true;
    const result = authGuard(to);
    expect(result).toBeInstanceOf(Promise);
    auth.isAuthenticated.value = true;
    auth.isLoading.value = false;
    await nextTick();
    await expect(result).resolves.toBe(true);
  });

  it("waits for Auth0 to finish loading, then redirects anonymous users", async () => {
    auth.isLoading.value = true;
    const result = authGuard(to);
    auth.isLoading.value = false;
    await nextTick();
    await expect(result).resolves.toBe(false);
    expect(auth.loginWithRedirect).toHaveBeenCalledWith({
      appState: { target: "/de/appointments" },
    });
  });
});
