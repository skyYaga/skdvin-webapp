import { describe, it, expect } from 'vitest'
import { mountComponent, mockAdmin, mockAuthenticatedUser, createMockSettingsStore } from '../helpers'
import AppointmentDetailsPanel from '@/components/AppointmentDetailsPanel.vue'

const defaultAppointment = () => ({
  tandem: 2,
  picOrVid: 1,
  picAndVid: 0,
  handcam: 0,
  note: 'Test note',
  customer: {
    firstName: 'Max',
    lastName: 'Mustermann',
    email: 'max@example.com',
    tel: '01234567890',
    zip: '12345',
    city: 'Berlin',
    jumpers: [
      { firstName: 'Jumper', lastName: 'One', dateOfBirth: '1990-01-01' },
    ],
  },
})

describe('AppointmentDetailsPanel.vue', () => {
  it('renders appointment section', async () => {
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('appointment.appointment')
  })

  it('shows tandem count', async () => {
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('2')
  })

  it('renders contact data section', async () => {
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('contactData')
  })

  it('shows notes section for admin users', async () => {
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('notes')
  })

  it('shows jumper data section for non-admin users', async () => {
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAuthenticatedUser(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('jumperData')
  })

  it('getDate returns null for empty dateOfBirth (prevents $d crash on invalid Date)', async () => {
    // In the real browser, $d(new Date(NaN), ...) throws:
    //   SyntaxError: The date provided is an invalid Date object.
    // The fix: getDate must return null for falsy/invalid dates,
    // and the template must guard against calling $d with null.
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAuthenticatedUser(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.vm.getDate('')).toBeNull()
    expect(wrapper.vm.getDate(undefined)).toBeNull()
    expect(wrapper.vm.getDate(null)).toBeNull()
  })

  it('shows customer name', async () => {
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('Max')
    expect(wrapper.html()).toContain('Mustermann')
  })

  it('shows the customer zip code and city in the contact data', async () => {
    const wrapper = await mountComponent(AppointmentDetailsPanel, {
      props: { appointment: defaultAppointment() },
      auth: mockAuthenticatedUser(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.text()).toMatch(/12345\s+Berlin/)
  })
})
