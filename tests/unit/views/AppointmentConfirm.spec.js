import { describe, it, expect } from 'vitest'
import { mountComponent, mockErrorRoute } from '../helpers'
import AppointmentConfirm from '@/views/AppointmentConfirm.vue'

describe('AppointmentConfirm.vue', () => {
  it('shows success message when no error message is passed', async () => {
    // No query params = success state
    const wrapper = await mountComponent(AppointmentConfirm, {
      route: { path: '/confirm' },
    })
    expect(wrapper.find('h3').text()).toMatch('almostdone')
  })

  it('shows error alert when message is passed in query', async () => {
    const wrapper = await mountComponent(AppointmentConfirm, {
      route: mockErrorRoute(),
    })
    expect(wrapper.find('h3').text()).toMatch('error.occurred')
  })

  it('displays confirmation content', async () => {
    const wrapper = await mountComponent(AppointmentConfirm, {
      route: { path: '/confirm' },
    })
    expect(wrapper.html()).toBeDefined()
    expect(wrapper.find('h3').exists()).toBe(true)
  })
})
