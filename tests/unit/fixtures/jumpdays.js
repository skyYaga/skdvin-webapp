/**
 * Test fixtures for jumpday data
 */

/**
 * Create a mock slot object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock slot
 */
export function createMockSlot(overrides = {}) {
  return {
    time: "10:00",
    tandem: 4,
    picOrVid: 2,
    picAndVid: 2,
    handcam: 3,
    tandemBooked: 0,
    picOrVidBooked: 0,
    picAndVidBooked: 0,
    handcamBooked: 0,
    tandemAvailable: 4,
    picOrVidAvailable: 2,
    picAndVidAvailable: 2,
    handcamAvailable: 3,
    ...overrides,
  };
}

/**
 * Create a mock jumpday object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock jumpday
 */
export function createMockJumpday(overrides = {}) {
  return {
    id: 1,
    date: "2026-03-15",
    from: "09:00",
    to: "17:00",
    interval: 60,
    allday: false,
    slots: [
      createMockSlot({ time: "10:00" }),
      createMockSlot({ time: "11:00" }),
      createMockSlot({ time: "12:00" }),
      createMockSlot({ time: "13:00" }),
      createMockSlot({ time: "14:00" }),
      createMockSlot({ time: "15:00" }),
      createMockSlot({ time: "16:00" }),
    ],
    ...overrides,
  };
}

/**
 * Create a mock jumpday with all-day option
 */
export function createAllDayJumpday(overrides = {}) {
  return createMockJumpday({
    allday: true,
    from: "00:00",
    to: "23:59",
    ...overrides,
  });
}

/**
 * Create an array of mock jumpdays
 * @param {number} count - Number of jumpdays to create
 * @returns {Array} Array of mock jumpdays
 */
export function createMockJumpdays(count = 3) {
  return Array.from({ length: count }, (_, i) =>
    createMockJumpday({
      id: i + 1,
      date: `2026-03-${String(15 + i).padStart(2, "0")}`,
    }),
  );
}

/**
 * Create a mock jumpday with bookings
 */
export function createJumpdayWithBookings(overrides = {}) {
  return createMockJumpday({
    slots: [
      createMockSlot({
        time: "10:00",
        tandemBooked: 2,
        picOrVidBooked: 1,
        tandemAvailable: 2,
        picOrVidAvailable: 1,
      }),
      createMockSlot({
        time: "11:00",
        tandemBooked: 1,
        handcamBooked: 1,
        tandemAvailable: 3,
        handcamAvailable: 2,
      }),
    ],
    ...overrides,
  });
}

/**
 * Create a mock jumpday that's fully booked
 */
export function createFullyBookedJumpday(overrides = {}) {
  return createMockJumpday({
    slots: [
      createMockSlot({
        time: "10:00",
        tandemBooked: 4,
        picOrVidBooked: 2,
        picAndVidBooked: 2,
        handcamBooked: 3,
        tandemAvailable: 0,
        picOrVidAvailable: 0,
        picAndVidAvailable: 0,
        handcamAvailable: 0,
      }),
    ],
    ...overrides,
  });
}
