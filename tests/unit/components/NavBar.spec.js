import { describe, it, expect, beforeEach } from 'vitest'
import { mountComponent, mockUnauthenticated, mockAuthenticatedUser, createMockSettingsStore } from '../helpers'
import NavBar from '@/components/NavBar.vue'

describe('NavBar.vue', () => {
  let settingsStore

  beforeEach(() => {
    settingsStore = createMockSettingsStore({
      commonSettings: {
        dropzone: {
          name: 'Example DZ',
        },
      },
    })
  })

  it('shows login button when not authenticated', async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockUnauthenticated(),
      stores: {
        settings: settingsStore,
      },
    })
    expect(wrapper.html()).toContain('login')
  })

  it('shows logout button when authenticated', async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockAuthenticatedUser(),
      stores: {
        settings: settingsStore,
      },
    })
    expect(wrapper.html()).toContain('logout')
  })

  it('displays public menu when not authenticated', async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockUnauthenticated(),
      stores: {
        settings: settingsStore,
      },
    })
    expect(wrapper.html()).not.toContain('profile')
  })

  it('displays profile menu when authenticated', async () => {
    const wrapper = await mountComponent(NavBar, {
      auth: mockAuthenticatedUser(),
      stores: {
        settings: settingsStore,
      },
    })
    expect(wrapper.html()).toContain('profile')
  })
})
