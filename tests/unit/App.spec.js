import { describe, it, expect } from 'vitest'
import { mountComponent } from './helpers'
import App from '@/App.vue'

describe('App.vue', () => {
  it('contains NavBar', async () => {
    const wrapper = await mountComponent(App)
    expect(wrapper.html()).toContain('nav')
  })

  it('contains router-view', async () => {
    const wrapper = await mountComponent(App)
    expect(wrapper.findComponent({ name: 'RouterView' }).exists()).toBe(true)
  })

  it('contains footer with links', async () => {
    const wrapper = await mountComponent(App)
    const html = wrapper.html()
    expect(html).toContain('footer')
    expect(html).toContain('skdv.in')
  })
})
