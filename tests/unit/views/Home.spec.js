import { describe, it, expect } from 'vitest'
import { mountComponent } from '../helpers'
import HomeView from '@/views/HomeView.vue'

describe('HomeView.vue', () => {
  it('contains BookAppointment component', async () => {
    const wrapper = await mountComponent(HomeView)
    expect(wrapper.findComponent({ name: 'BookAppointment' }).exists()).toBe(true)
  })

  it('displays homepage hint component', async () => {
    const wrapper = await mountComponent(HomeView)
    expect(wrapper.findComponent({ name: 'HomepageHint' }).exists()).toBe(true)
  })
})
