/**
 * Test fixtures barrel export
 *
 * Import all test fixtures from a single location:
 * import { createMockAppointment, createMockJumpday } from '../fixtures'
 */

// Appointment fixtures
export {
  createMockAppointment,
  createUnconfirmedAppointment,
  createActiveAppointment,
  createDoneAppointment,
  createMockAppointments,
  createAppointmentWithNote,
  createAppointmentWithVideos,
  createMockGroupSlot,
} from "./appointments";

// Jumpday fixtures
export {
  createMockSlot,
  createMockJumpday,
  createAllDayJumpday,
  createMockJumpdays,
  createJumpdayWithBookings,
  createFullyBookedJumpday,
} from "./jumpdays";

// User and staff fixtures
export {
  createMockUser,
  createAdminUser,
  createModeratorUser,
  createMockTandemmaster,
  createMockTandemmasters,
  createMockVideoflyer,
  createMockVideoflyers,
  createMockAssignment,
  createTimedAssignment,
} from "./users";

// Settings fixtures
export {
  createMockCommonSettings,
  createMockAdminSettings,
  createMockLanguageSettings,
  createMockLanguageSettingsAll,
  createMockSettings,
  createSettingsWithSelfAssignment,
  createSettingsWithPicAndVid,
} from "./settings";
