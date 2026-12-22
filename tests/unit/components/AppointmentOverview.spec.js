import { describe, it, expect, vi } from 'vitest'
import { mountComponent, mockAdmin, createMockAppointmentsStore } from '../helpers'
import { createMockAppointment } from '../fixtures'

vi.mock('@/shared/appointment-service', () => ({
  appointmentService: {
    updateAppointmentState: vi.fn().mockResolvedValue({ success: true }),
  },
}))

// Lazy import to avoid hoisting issues with vi.mock
const getComponent = () => import('@/components/AppointmentOverview.vue').then(m => m.default)

describe('AppointmentOverview.vue', () => {
  it('renders appointment ID and customer name', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ appointmentId: 42 })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
      auth: mockAdmin(),
    })
    const html = wrapper.html()
    expect(html).toContain('42')
    expect(html).toContain('John')
  })

  it('shows picOrVid count when > 0', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ picOrVid: 2, picAndVid: 0, handcam: 0 })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
      auth: mockAdmin(),
    })
    expect(wrapper.html()).toContain('2')
  })

  it('hides picOrVid section when count is 0', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ picOrVid: 0, picAndVid: 0, handcam: 0 })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    // The count "0" should not appear for photo/vid sections
    expect(wrapper.find('[data-testid="picOrVid"]').exists()).toBe(false)
  })

  it('shows note when appointment has one', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ note: 'Special request' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    expect(wrapper.html()).toContain('Special request')
  })

  it('hides note section when note is empty', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ note: '' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    // No text area for empty notes
    expect(wrapper.find('textarea').exists()).toBe(false)
  })

  it('computes ACTIVE color as green', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ state: 'ACTIVE' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    expect(wrapper.vm.getColorForState).toContain('green')
  })

  it('computes UNCONFIRMED color as amber', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ state: 'UNCONFIRMED' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    expect(wrapper.vm.getColorForState).toContain('amber')
  })

  it('computes DONE color as grey', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ state: 'DONE' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    expect(wrapper.vm.getColorForState).toContain('grey')
  })
})
