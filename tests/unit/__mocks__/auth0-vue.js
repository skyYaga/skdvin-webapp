import { vi } from "vitest";
import { ref } from "vue";

// Shared mutable state — updated by mountHelper before each mount
const _state = {
  isAuthenticated: false,
  isLoading: false,
  user: {
    name: "Test User",
    email: "test@example.com",
    "https://skdv.in/roles": [],
  },
};

/**
 * Called by mountHelper to set up auth state before mounting a component.
 * @param {Object} state
 */
export function __setMockAuth(state) {
  Object.assign(_state, state);
}

export const useAuth0 = vi.fn(() => ({
  isAuthenticated: ref(_state.isAuthenticated),
  isLoading: ref(_state.isLoading),
  user: ref({ ..._state.user }),
  getAccessTokenSilently: vi.fn().mockResolvedValue("test-token"),
  loginWithRedirect: vi.fn(),
  logout: vi.fn(),
}));

export const createAuth0 = vi.fn(() => ({
  install: vi.fn(),
}));
