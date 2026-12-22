import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mountComponent, mockAdmin, mockAuthenticatedUser, createMockAppointmentsStore } from '../helpers'

const invalidFormStub = {
  template: '<form><slot /></form>',
  methods: {
    validate: vi.fn().mockResolvedValue({ valid: false }),
    reset: vi.fn(),
    resetValidation: vi.fn(),
  },
}
import { createMockAppointment } from '../fixtures'

vi.mock('@/shared/appointment-service', () => ({
  appointmentService: {
    saveAppointment: vi.fn().mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
    saveAdminAppointment: vi.fn().mockResolvedValue({ success: true, payload: { appointmentId: 1 } }),
  },
}))

const getComponent = () => import('@/components/CustomerConfirmationForm.vue').then(m => m.default)

describe('CustomerConfirmationForm.vue', () => {
  it('renders appointment details panel', async () => {
    const CustomerConfirmationForm = await getComponent()
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
    })
    expect(wrapper.findComponent({ name: 'AppointmentDetailsPanel' }).exists()).toBe(true)
  })

  it('shows regulations and privacy checkboxes for regular users', async () => {
    const CustomerConfirmationForm = await getComponent()
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAuthenticatedUser(),
    })
    expect(wrapper.html()).toContain('jumpregulations.accept')
    // Privacy policy section is rendered (contains a checkbox with privacy rules)
    expect(wrapper.html()).toContain('rules.privacyPolicy')
  })

  it('hides regulations checkboxes for admin users', async () => {
    const CustomerConfirmationForm = await getComponent()
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAdmin(),
    })
    expect(wrapper.html()).not.toContain('jumpregulations.accept')
  })

  it('shows back button', async () => {
    const CustomerConfirmationForm = await getComponent()
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
    })
    expect(wrapper.html()).toContain('back')
  })

  it('emits on-customer-confirmation-back when back is called', async () => {
    const CustomerConfirmationForm = await getComponent()
    const appointment = createMockAppointment()
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment },
    })
    wrapper.vm.back()
    expect(wrapper.emitted('on-customer-confirmation-back')).toBeTruthy()
  })

  it('does not save appointment when form validation fails', async () => {
    const { appointmentService } = await import('@/shared/appointment-service')
    appointmentService.saveAppointment.mockClear()

    const CustomerConfirmationForm = await getComponent()
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      stubs: { 'v-form': invalidFormStub },
    })
    await wrapper.vm.saveAppointment()
    expect(appointmentService.saveAppointment).not.toHaveBeenCalled()
  })

  it('isAdminOrModerator is true for admin', async () => {
    const CustomerConfirmationForm = await getComponent()
    const wrapper = await mountComponent(CustomerConfirmationForm, {
      props: { appointment: createMockAppointment() },
      auth: mockAdmin(),
    })
    expect(wrapper.vm.isAdminOrModerator).toBe(true)
  })
})
