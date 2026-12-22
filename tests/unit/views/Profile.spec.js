import { describe, it, expect } from 'vitest'
import { mountComponent, mockAuthenticatedUser } from '../helpers'
import ProfileView from '@/views/ProfileView.vue'

describe('ProfileView.vue', () => {
  it('should render user details', async () => {
    const auth = mockAuthenticatedUser()
    auth.user = {
      name: 'Bob',
      email: 'bob@example.com',
      'https://skdv.in/roles': [],
    }

    const wrapper = await mountComponent(ProfileView, {
      auth,
    })

    expect(wrapper.find('h2').text()).toMatch(auth.user.email)
  })

  it('displays user email', async () => {
    const auth = mockAuthenticatedUser()
    auth.user = {
      name: 'Test User',
      email: 'test@example.com',
      'https://skdv.in/roles': [],
    }

    const wrapper = await mountComponent(ProfileView, {
      auth,
    })

    // ProfileView displays email in h2, not user name
    expect(wrapper.html()).toContain('test@example.com')
  })
})
