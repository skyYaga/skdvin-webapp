import { describe, it, expect } from 'vitest'
import { mountComponent, mockAdmin, createMockSettingsStore } from '../helpers'
import InfoDialog from '@/components/InfoDialog.vue'

describe('InfoDialog.vue', () => {
  it('renders a dialog element', async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: 'Test Heading', text: 'Test text' },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('v-dialog')
  })

  it('sanitizedText returns sanitized HTML', async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: 'Test', text: '<b>Bold</b><script>alert(1)</script>' },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.vm.sanitizedText).toContain('<b>Bold</b>')
    expect(wrapper.vm.sanitizedText).not.toContain('<script>')
  })

  it('pricelist returns empty string when commonSettings has no dropzone', async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: 'Test', text: '' },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore({ commonSettings: {} }) },
    })
    expect(wrapper.vm.pricelist).toBe('')
  })

  it('dialog starts closed', async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: 'Test', text: '' },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.vm.dialog).toBe(false)
  })

  it('renders pricelist link text', async () => {
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: 'Test', text: '' },
      auth: mockAdmin(),
      stores: { settings: createMockSettingsStore() },
    })
    expect(wrapper.html()).toContain('pricelist.infos')
  })

  it('opens from a focusable button with an accessible name', async () => {
    const vDialogStub = { template: '<div><slot name="activator" :props="{}" /></div>' }
    const wrapper = await mountComponent(InfoDialog, {
      props: { heading: 'Handcam', text: 'x' },
      stores: { settings: createMockSettingsStore() },
      stubs: { 'v-dialog': vDialogStub },
    })
    const btn = wrapper.findComponent({ name: 'VBtn' })
    expect(btn.props('icon')).toBe('mdi-information')
    expect(btn.attributes('aria-label')).toBe('a11y.moreInfo')
    expect(wrapper.findComponent({ name: 'VIcon' }).exists()).toBe(false)
  })
})
