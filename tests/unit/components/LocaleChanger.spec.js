import { describe, it, expect } from 'vitest'
import { mountComponent, mockAdmin, createMockAppointmentsStore, createMockSettingsStore } from '../helpers'
import LocaleChanger from '@/components/LocaleChanger.vue'

describe('LocaleChanger.vue', () => {
  it('renders the language toggle button', async () => {
    const wrapper = await mountComponent(LocaleChanger, {
      auth: mockAdmin(),
      stores: {
        appointments: createMockAppointmentsStore(),
        settings: createMockSettingsStore(),
      },
    })
    expect(wrapper.find('button').exists()).toBe(true)
  })

  it('menuOpen starts as false', async () => {
    const wrapper = await mountComponent(LocaleChanger, {
      auth: mockAdmin(),
      stores: {
        appointments: createMockAppointmentsStore(),
        settings: createMockSettingsStore(),
      },
    })
    expect(wrapper.vm.menuOpen).toBe(false)
  })

  it('toggleMenu opens the menu', async () => {
    const wrapper = await mountComponent(LocaleChanger, {
      auth: mockAdmin(),
      stores: {
        appointments: createMockAppointmentsStore(),
        settings: createMockSettingsStore(),
      },
    })
    wrapper.vm.toggleMenu()
    expect(wrapper.vm.menuOpen).toBe(true)
  })

  it('toggleMenu closes the menu if already open', async () => {
    const wrapper = await mountComponent(LocaleChanger, {
      auth: mockAdmin(),
      stores: {
        appointments: createMockAppointmentsStore(),
        settings: createMockSettingsStore(),
      },
    })
    wrapper.vm.menuOpen = true
    wrapper.vm.toggleMenu()
    expect(wrapper.vm.menuOpen).toBe(false)
  })

  it('longLang returns Deutsch for de locale', async () => {
    const wrapper = await mountComponent(LocaleChanger, {
      auth: mockAdmin(),
      stores: {
        appointments: createMockAppointmentsStore(),
        settings: createMockSettingsStore(),
      },
    })
    expect(wrapper.vm.longLang('de')).toBe('Deutsch')
  })

  it('longLang returns English for en locale', async () => {
    const wrapper = await mountComponent(LocaleChanger, {
      auth: mockAdmin(),
      stores: {
        appointments: createMockAppointmentsStore(),
        settings: createMockSettingsStore(),
      },
    })
    expect(wrapper.vm.longLang('en')).toBe('English')
  })
})
