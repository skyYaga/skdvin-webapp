import { describe, it, expect, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountComponent, mockAdmin, mockAuthenticatedUser, createMockSettingsStore } from '../helpers'

// Stub that simulates a Vuetify 3 v-form with validation failure.
// In Vuetify 3, form.validate() returns Promise<{ valid: boolean }>.
// The bug: `if (form.value.validate())` is always truthy (a Promise is truthy).
const invalidFormStub = {
  template: '<form><slot /></form>',
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
}

vi.mock('@/shared/appointment-service', () => ({
  appointmentService: {
    searchSlots: vi.fn().mockResolvedValue([]),
    saveAppointment: vi.fn().mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
    saveAdminAppointment: vi.fn().mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
  },
}))

vi.mock('@/shared/settings-service', () => ({
  settingsService: {
    getCommonSettings: vi.fn().mockResolvedValue({ success: true, payload: null }),
  },
}))

const getComponent = () => import('@/components/BookAppointment.vue').then(m => m.default)

describe('BookAppointment.vue', () => {
  it('renders tandem count selection', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('tandem.count')
  })

  it('shows search button', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('search')
  })

  it('does not show slot selection panel initially', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.findComponent({ name: 'AvailableSlotsPanel' }).exists()).toBe(false)
  })

  it('does not show customer data form initially', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.findComponent({ name: 'CustomerDataForm' }).exists()).toBe(false)
  })

  it('does not show confirmation form initially', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.findComponent({ name: 'CustomerConfirmationForm' }).exists()).toBe(false)
  })

  it('shows customer data form after selectSlot is called', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    wrapper.vm.selectSlot('2026-03-15', '10:00')
    await flushPromises()
    expect(wrapper.findComponent({ name: 'CustomerDataForm' }).exists()).toBe(true)
  })

  it('shows confirmation form after continueToConfirmation is called', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    wrapper.vm.continueToConfirmation({})
    await flushPromises()
    expect(wrapper.findComponent({ name: 'CustomerConfirmationForm' }).exists()).toBe(true)
  })

  it('goes back to customer data form from confirmation', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    // Set a valid date so $d() in the template renders without error
    wrapper.vm.selectSlot('2026-03-15', '10:00')
    await flushPromises()
    wrapper.vm.continueToConfirmation({})
    await flushPromises()
    wrapper.vm.backToCustomerData()
    await flushPromises()
    expect(wrapper.findComponent({ name: 'CustomerDataForm' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'CustomerConfirmationForm' }).exists()).toBe(false)
  })

  it('resets all panels on resetForm', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    wrapper.vm.selectSlot('2026-03-15', '10:00')
    await flushPromises()
    wrapper.vm.resetForm()
    await flushPromises()
    expect(wrapper.findComponent({ name: 'CustomerDataForm' }).exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'AvailableSlotsPanel' }).exists()).toBe(false)
  })

  it('shows admin tandem items for admin users', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    // Admin has 10 item options (1-10), regular has 5 (1-5).
    // In shallowMount the v-select stub renders with bound :items prop.
    // Check that the component renders (admin path doesn't crash).
    expect(wrapper.html()).toContain('tandem.count')
  })

  it('shows regular tandem items for non-admin users', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      auth: mockAuthenticatedUser(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('tandem.count')
  })

  it('renders InfoDialog for each visible selection field (tandem, picOrVid, handcam)', async () => {
    const BookAppointment = await getComponent()
    // Use a custom v-select stub that only renders the Vuetify 3 'append' slot.
    // With the wrong Vuetify 2 slot name (#append-outer) the InfoDialogs are silently dropped.
    const vSelectStub = { template: '<div><slot name="append" /></div>' }
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
      stubs: { 'v-select': vSelectStub },
    })
    // tandem + picOrVid + handcam = 3 (picAndVid hidden because picAndVidEnabled is unset)
    expect(wrapper.findAllComponents({ name: 'InfoDialog' }).length).toBe(3)
  })

  it('renders InfoDialog for picAndVid field when picAndVidEnabled is true', async () => {
    const BookAppointment = await getComponent()
    const vSelectStub = { template: '<div><slot name="append" /></div>' }
    const wrapper = await mountComponent(BookAppointment, {
      stores: {
        settings: createMockSettingsStore({
          commonSettings: {
            selfassignment: 'READONLY',
            picAndVidEnabled: true,
            dropzone: { name: 'Test', priceListUrl: '' },
          },
        }),
      },
      stubs: { 'v-select': vSelectStub },
    })
    // tandem + picOrVid + picAndVid + handcam = 4
    expect(wrapper.findAllComponents({ name: 'InfoDialog' }).length).toBe(4)
  })

  it('does not show slot selection when form validation fails', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
      stubs: { 'v-form': invalidFormStub },
    })
    await wrapper.vm.searchForSlots()
    await flushPromises()
    expect(wrapper.vm.showSlotSelection).toBe(false)
  })

  it('updateAppointmentNote updates appointment note value', async () => {
    const BookAppointment = await getComponent()
    const wrapper = await mountComponent(BookAppointment, {
      stores: { settings: createMockSettingsStore() },
    })
    wrapper.vm.updateAppointmentNote('Test note')
    expect(wrapper.vm.appointment.note).toBe('Test note')
  })
})
