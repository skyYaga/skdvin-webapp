import { describe, it, expect, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountComponent, mockAdmin, mockAuthenticatedUser } from '../helpers'
import JumperDetailsForm from '@/components/JumperDetailsForm.vue'

const mockJumper = {
  firstName: 'Jane',
  lastName: 'Doe',
  dateOfBirth: '1990-05-15',
  weight: 70,
}

describe('JumperDetailsForm.vue', () => {
  it('renders the translated jumper heading', async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
    })
    // messages are empty in unit tests, so the key is rendered; the
    // translated text ("Springer*in 1" / "Jumper 1") is checked in e2e
    expect(wrapper.find('h3').text()).toBe('jumperHeading')
  })

  it('isAdmin is true for admin users', async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
      auth: mockAdmin(),
    })
    expect(wrapper.vm.isAdmin).toBe(true)
  })

  it('isAdmin is false for regular users', async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
      auth: mockAuthenticatedUser(),
    })
    expect(wrapper.vm.isAdmin).toBe(false)
  })

  it('populates jumper data from bookedJumper prop on mount', async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: mockJumper },
    })
    await flushPromises()
    expect(wrapper.vm.jumper.firstName).toBe('Jane')
    expect(wrapper.vm.jumper.lastName).toBe('Doe')
    expect(wrapper.vm.jumper.weight).toBe(70)
  })

  it('getJumper returns current jumper data', async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: mockJumper },
    })
    await flushPromises()
    const jumper = wrapper.vm.getJumper()
    expect(jumper.firstName).toBe('Jane')
    expect(jumper.weight).toBe(70)
  })

  it('renders a labelled remove button in the text field append slot for admin users', async () => {
    // The v-icon lives inside:
    //   v-menu > #activator scoped slot > v-text-field > #append slot
    // Shallow-stubbed v-menu doesn't render named/scoped slots — stub it to
    // render its #activator slot.
    // v-text-field is stubbed to only render the Vuetify 3 'append' slot
    // (not the removed 'append-outer' slot from Vuetify 2).
    const vMenuStub = { template: '<div><slot name="activator" :props="{}" /></div>' }
    const vTextFieldStub = { template: '<div><slot name="append" /></div>' }
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
      auth: mockAdmin(),
      stubs: { 'v-menu': vMenuStub, 'v-text-field': vTextFieldStub },
    })
    // a real, focusable button with an accessible name (not a bare v-icon)
    const remove = wrapper.findComponent({ name: 'VBtn' })
    expect(remove.exists()).toBe(true)
    expect(remove.attributes('aria-label')).toBe('a11y.removeJumper')
  })

  it('emits on-remove-jumper with jumper number when removeJumper is called', async () => {
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 3, bookedJumper: {} },
    })
    wrapper.vm.removeJumper()
    expect(wrapper.emitted('on-remove-jumper')).toBeTruthy()
    expect(wrapper.emitted('on-remove-jumper')[0][0]).toBe(3)
  })

  it('opens the date-of-birth picker on the year view', async () => {
    vi.useFakeTimers()
    const wrapper = await mountComponent(JumperDetailsForm, {
      props: { jumperNum: 1, bookedJumper: {} },
    })
    const picker = wrapper.findComponent({ name: 'VDatePicker' })
    expect(picker.exists()).toBe(true)
    wrapper.vm.menu = true
    await wrapper.vm.$nextTick()
    vi.runAllTimers()
    await wrapper.vm.$nextTick()
    expect(picker.props('viewMode')).toBe('year')
    vi.useRealTimers()
  })
})
