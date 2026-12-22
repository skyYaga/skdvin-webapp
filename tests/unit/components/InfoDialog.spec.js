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
})
