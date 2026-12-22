import { vi } from 'vitest'

export const Editor = vi.fn().mockImplementation(() => ({
  on: vi.fn(),
  destroy: vi.fn(),
  setContent: vi.fn(),
}))

export const EditorContent = {
  name: 'EditorContent',
  template: '<div class="editor-content"></div>',
}

export const EditorMenuBar = {
  name: 'EditorMenuBar',
  template: '<div><slot :commands="{}" :isActive="() => false" /></div>',
}
