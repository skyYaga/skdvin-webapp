/**
 * Test helpers barrel export
 *
 * Import all test utilities from a single location:
 * import { mountComponent, mockAdmin, createMockAppointment } from '../helpers'
 */

// Mount helpers
export {
  mountComponent,
  mountDeep,
  nextTick,
  triggerAndWait,
} from './mountHelper'

// Auth mocks
export {
  ROLES,
  createMockUser,
  createMockAuth,
  mockUnauthenticated,
  mockAuthenticatedUser,
  mockAdmin,
  mockModerator,
  mockTandemmaster,
  mockVideoflyer,
  mockMultiRole,
  mockLoading,
} from './mockAuth'

// Store mocks
export {
  createMockAppointmentsStore,
  createMockJumpdayStore,
  createMockSettingsStore,
  createMockTandemmasterStore,
  createMockVideoflyerStore,
  createMockUsersStore,
  createMockLegacyVouchersStore,
  createDefaultStores,
} from './mockStores'

// Router mocks
export {
  createMockRoute,
  mockAppointmentDetailsRoute,
  mockAppointmentsRoute,
  mockJumpdaysRoute,
  mockHomeRoute,
  mockProfileRoute,
  mockSettingsRoute,
  mockErrorRoute,
  mockSuccessRoute,
} from './mockRouter'

// i18n mocks
export {
  createMock$t,
  createMockI18n,
  commonTranslations,
} from './mockI18n'

// Vuetify helpers
export {
  findButtonByText,
  findTextFieldByLabel,
  findSelectByLabel,
  findCheckboxByLabel,
  isDialogVisible,
  isSnackbarVisible,
  getSnackbarText,
  clickButton,
  setTextField,
  setSelect,
  toggleCheckbox,
} from './mockVuetify'
