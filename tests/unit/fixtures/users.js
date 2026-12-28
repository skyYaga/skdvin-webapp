/**
 * Test fixtures for user and staff data
 */

import { ROLES } from "../helpers/mockAuth";

/**
 * Create a mock user object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock user
 */
export function createMockUser(overrides = {}) {
  return {
    id: 1,
    email: "test@example.com",
    name: "Test User",
    roles: [],
    ...overrides,
  };
}

/**
 * Create a mock admin user
 */
export function createAdminUser(overrides = {}) {
  return createMockUser({
    id: 1,
    email: "admin@example.com",
    name: "Admin User",
    roles: [ROLES.ADMIN],
    ...overrides,
  });
}

/**
 * Create a mock moderator user
 */
export function createModeratorUser(overrides = {}) {
  return createMockUser({
    id: 2,
    email: "moderator@example.com",
    name: "Moderator User",
    roles: [ROLES.MODERATOR],
    ...overrides,
  });
}

/**
 * Create a mock tandemmaster object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock tandemmaster
 */
export function createMockTandemmaster(overrides = {}) {
  return {
    id: 1,
    firstName: "John",
    lastName: "Tandem",
    email: "john.tandem@example.com",
    tel: "+49 123 456789",
    handcam: true,
    favorite: false,
    assignments: [],
    ...overrides,
  };
}

/**
 * Create an array of mock tandemmasters
 * @param {number} count - Number of tandemmasters to create
 * @returns {Array} Array of mock tandemmasters
 */
export function createMockTandemmasters(count = 3) {
  return Array.from({ length: count }, (_, i) =>
    createMockTandemmaster({
      id: i + 1,
      firstName: `Tandem${i + 1}`,
      lastName: "Master",
      email: `tandem${i + 1}@example.com`,
      favorite: i === 0, // First one is favorite
      handcam: i % 2 === 0, // Every other one has handcam
    }),
  );
}

/**
 * Create a mock videoflyer object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock videoflyer
 */
export function createMockVideoflyer(overrides = {}) {
  return {
    id: 1,
    firstName: "Jane",
    lastName: "Video",
    email: "jane.video@example.com",
    tel: "+49 123 456789",
    picAndVid: true,
    favorite: false,
    assignments: [],
    ...overrides,
  };
}

/**
 * Create an array of mock videoflyers
 * @param {number} count - Number of videoflyers to create
 * @returns {Array} Array of mock videoflyers
 */
export function createMockVideoflyers(count = 3) {
  return Array.from({ length: count }, (_, i) =>
    createMockVideoflyer({
      id: i + 1,
      firstName: `Video${i + 1}`,
      lastName: "Flyer",
      email: `video${i + 1}@example.com`,
      favorite: i === 0, // First one is favorite
      picAndVid: i % 2 === 0, // Every other one does pic+vid
    }),
  );
}

/**
 * Create a mock assignment object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock assignment
 */
export function createMockAssignment(overrides = {}) {
  return {
    id: 1,
    jumpdayId: 1,
    date: "2026-03-15",
    allday: true,
    from: null,
    to: null,
    ...overrides,
  };
}

/**
 * Create a mock assignment with time range
 */
export function createTimedAssignment(overrides = {}) {
  return createMockAssignment({
    allday: false,
    from: "10:00",
    to: "14:00",
    ...overrides,
  });
}
