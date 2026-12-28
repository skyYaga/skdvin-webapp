/**
 * Test fixtures for appointment data
 */

/**
 * Create a mock appointment object
 * @param {Object} overrides - Properties to override
 * @returns {Object} Mock appointment
 */
export function createMockAppointment(overrides = {}) {
  return {
    appointmentId: 1,
    date: "2026-03-15T10:00:00.000Z",
    tandem: 2,
    picOrVid: 1,
    picAndVid: 0,
    handcam: 1,
    note: "",
    state: "CONFIRMED",
    customer: {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      tel: "+49 123 456789",
      zip: "12345",
      city: "Berlin",
      jumpers: [
        {
          firstName: "John",
          lastName: "Doe",
          dateOfBirth: "1990-01-01",
          weight: 75,
        },
        {
          firstName: "Jane",
          lastName: "Doe",
          dateOfBirth: "1992-05-15",
          weight: 65,
        },
      ],
    },
    ...overrides,
  };
}

/**
 * Create a mock appointment in UNCONFIRMED state
 */
export function createUnconfirmedAppointment(overrides = {}) {
  return createMockAppointment({
    state: "UNCONFIRMED",
    ...overrides,
  });
}

/**
 * Create a mock appointment in ACTIVE state
 */
export function createActiveAppointment(overrides = {}) {
  return createMockAppointment({
    state: "ACTIVE",
    ...overrides,
  });
}

/**
 * Create a mock appointment in DONE state
 */
export function createDoneAppointment(overrides = {}) {
  return createMockAppointment({
    state: "DONE",
    ...overrides,
  });
}

/**
 * Create an array of mock appointments
 * @param {number} count - Number of appointments to create
 * @returns {Array} Array of mock appointments
 */
export function createMockAppointments(count = 3) {
  return Array.from({ length: count }, (_, i) =>
    createMockAppointment({
      appointmentId: i + 1,
      date: `2026-03-${String(15 + i).padStart(2, "0")}T${String(10 + i).padStart(2, "0")}:00:00.000Z`,
      customer: {
        firstName: `Customer${i + 1}`,
        lastName: "Test",
        email: `customer${i + 1}@example.com`,
        tel: `+49 123 ${String(i).padStart(6, "0")}`,
        zip: "12345",
        city: "Berlin",
        jumpers: [
          {
            firstName: `Customer${i + 1}`,
            lastName: "Test",
            dateOfBirth: "1990-01-01",
            weight: 70 + i * 5,
          },
        ],
      },
    }),
  );
}

/**
 * Mock appointment with note
 */
export function createAppointmentWithNote(note = "Test note") {
  return createMockAppointment({
    note,
  });
}

/**
 * Mock appointment with multiple video options
 */
export function createAppointmentWithVideos(overrides = {}) {
  return createMockAppointment({
    picOrVid: 0,
    picAndVid: 2,
    handcam: 1,
    ...overrides,
  });
}

/**
 * Mock group slot for research
 */
export function createMockGroupSlot(overrides = {}) {
  return {
    date: "2026-03-15",
    slots: [
      {
        time: "10:00",
        tandemAvailable: 4,
        picOrVidAvailable: 2,
        picAndVidAvailable: 2,
        handcamAvailable: 3,
      },
      {
        time: "11:00",
        tandemAvailable: 4,
        picOrVidAvailable: 2,
        picAndVidAvailable: 2,
        handcamAvailable: 3,
      },
    ],
    firstTime: "10:00",
    lastTime: "11:00",
    tandemAvailable: 8,
    picOrVidAvailable: 4,
    picAndVidAvailable: 4,
    handcamAvailable: 6,
    ...overrides,
  };
}
