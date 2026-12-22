import { describe, it, expect, vi } from 'vitest'
import { mountComponent, mockAdmin } from '../helpers'

// tiptap and tiptap-extensions are aliased to mocks in vite.config.js (VITEST mode)
// because the old tiptap v1 package is not installed (project uses @tiptap v2)
const getComponent = () => import('@/components/WysiwygEditor.vue').then(m => m.default)

describe('WysiwygEditor.vue', () => {
  it('renders the editor container', async () => {
    const WysiwygEditor = await getComponent()
    const wrapper = await mountComponent(WysiwygEditor, {
      props: { editorHtml: '<p>Hello</p>' },
      auth: mockAdmin(),
    })
    expect(wrapper.html()).toContain('editor')
  })

  it('creates Editor instance on mount', async () => {
    const { Editor } = await import('tiptap')
    const WysiwygEditor = await getComponent()
    await mountComponent(WysiwygEditor, {
      props: { editorHtml: '<p>Test</p>' },
      auth: mockAdmin(),
    })
    expect(Editor).toHaveBeenCalled()
  })

  it('destroys editor on unmount', async () => {
    const { Editor } = await import('tiptap')
    const mockDestroy = vi.fn()
    Editor.mockImplementationOnce(() => ({
      on: vi.fn(),
      destroy: mockDestroy,
      setContent: vi.fn(),
    }))
    const WysiwygEditor = await getComponent()
    const wrapper = await mountComponent(WysiwygEditor, {
      props: { editorHtml: '' },
      auth: mockAdmin(),
    })
    wrapper.unmount()
    expect(mockDestroy).toHaveBeenCalled()
  })
})
