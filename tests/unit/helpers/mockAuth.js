import { vi } from "vitest";

/**
 * Role constants matching src/shared/roles.js
 */
export const ROLES = {
  ADMIN: "ROLE_ADMIN",
  MODERATOR: "ROLE_MODERATOR",
  TANDEMMASTER: "ROLE_TANDEMMASTER",
  VIDEOFLYER: "ROLE_VIDEOFLYER",
};

/**
 * Create a mock Auth0 user object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock user object
 */
export function createMockUser(overrides = {}) {
  return {
    name: "Test User",
    email: "test@example.com",
    "https://skdv.in/roles": [],
    ...overrides,
  };
}

/**
 * Create a mock Auth0 configuration for testing
 * @param {Object} options - Configuration options
 * @returns {Object} Mock Auth0 configuration
 */
export function createMockAuth(options = {}) {
  const {
    isAuthenticated = false,
    isLoading = false,
    user = null,
    roles = [],
    token = "test-token",
  } = options;

  return {
    isAuthenticated,
    isLoading,
    user:
      user ||
      (isAuthenticated
        ? createMockUser({ "https://skdv.in/roles": roles })
        : null),
    token,
    roles,
  };
}

/**
 * Preset: Unauthenticated user
 */
export const mockUnauthenticated = () =>
  createMockAuth({
    isAuthenticated: false,
    user: null,
  });

/**
 * Preset: Authenticated regular user (no special roles)
 */
export const mockAuthenticatedUser = () =>
  createMockAuth({
    isAuthenticated: true,
    roles: [],
  });

/**
 * Preset: Authenticated admin user
 */
export const mockAdmin = () =>
  createMockAuth({
    isAuthenticated: true,
    roles: [ROLES.ADMIN],
    user: createMockUser({
      name: "Admin User",
      email: "admin@example.com",
      "https://skdv.in/roles": [ROLES.ADMIN],
    }),
  });

/**
 * Preset: Authenticated moderator user
 */
export const mockModerator = () =>
  createMockAuth({
    isAuthenticated: true,
    roles: [ROLES.MODERATOR],
    user: createMockUser({
      name: "Moderator User",
      email: "moderator@example.com",
      "https://skdv.in/roles": [ROLES.MODERATOR],
    }),
  });

/**
 * Preset: Authenticated tandemmaster user
 */
export const mockTandemmaster = () =>
  createMockAuth({
    isAuthenticated: true,
    roles: [ROLES.TANDEMMASTER],
    user: createMockUser({
      name: "Tandemmaster User",
      email: "tandemmaster@example.com",
      "https://skdv.in/roles": [ROLES.TANDEMMASTER],
    }),
  });

/**
 * Preset: Authenticated videoflyer user
 */
export const mockVideoflyer = () =>
  createMockAuth({
    isAuthenticated: true,
    roles: [ROLES.VIDEOFLYER],
    user: createMockUser({
      name: "Videoflyer User",
      email: "videoflyer@example.com",
      "https://skdv.in/roles": [ROLES.VIDEOFLYER],
    }),
  });

/**
 * Preset: User with multiple roles
 * @param {Array<string>} roles - Array of role constants
 */
export const mockMultiRole = (roles = []) =>
  createMockAuth({
    isAuthenticated: true,
    roles,
    user: createMockUser({
      name: "Multi-Role User",
      email: "multi@example.com",
      "https://skdv.in/roles": roles,
    }),
  });

/**
 * Preset: Loading state (authentication in progress)
 */
export const mockLoading = () =>
  createMockAuth({
    isAuthenticated: false,
    isLoading: true,
    user: null,
  });
