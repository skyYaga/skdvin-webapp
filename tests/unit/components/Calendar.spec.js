import { describe, it, expect } from 'vitest'
import { mountComponent, createMockJumpdayStore } from '../helpers'
import { createMockJumpdays } from '../fixtures'
import CalendarPicker from '@/components/CalendarPicker.vue'

describe('CalendarPicker.vue', () => {
  it('renders v-date-picker element', async () => {
    const wrapper = await mountComponent(CalendarPicker, {
      stores: {
        jumpday: createMockJumpdayStore({
          jumpdays: createMockJumpdays(3),
        }),
      },
    })
    // Without full Vuetify component registration (Node 16 incompatibility),
    // Vuetify components render as custom HTML elements.
    expect(wrapper.find('v-date-picker').exists()).toBe(true)
  })

  it('shows jumpday events (green dots) on calendar', async () => {
    const jumpdays = createMockJumpdays(3)
    const wrapper = await mountComponent(CalendarPicker, {
      stores: {
        jumpday: createMockJumpdayStore({ jumpdays }),
      },
    })

    // jumpdayDates computed exposes the YYYY-MM-DD array bound to :events prop
    expect(wrapper.vm.jumpdayDates).toBeDefined()
    expect(wrapper.vm.jumpdayDates).toContain('2026-03-15')
  })

  describe('onMonthUpdate', () => {
    it('emits handle-month-change with YYYY-MM when given a number (Vuetify 3 @update:month format, 0-indexed)', async () => {
      const wrapper = await mountComponent(CalendarPicker, {
        props: { date: '2026-03-30' },
        stores: { jumpday: createMockJumpdayStore() },
      })
      // Vuetify 3 fires @update:month with a 0-indexed month number
      wrapper.vm.onMonthUpdate(3) // 3 = April (0-indexed)
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('handle-month-change')).toBeTruthy()
      expect(wrapper.emitted('handle-month-change')[0][0]).toBe('2026-04')
    })

    it('uses updated year when year changes before month navigation', async () => {
      const wrapper = await mountComponent(CalendarPicker, {
        props: { date: '2026-12-15' },
        stores: { jumpday: createMockJumpdayStore() },
      })
      // Simulate year change (Dec → Jan crosses year boundary)
      wrapper.vm.onYearUpdate(2027)
      wrapper.vm.onMonthUpdate(0) // 0 = January (0-indexed)
      await wrapper.vm.$nextTick()
      const emitted = wrapper.emitted('handle-month-change')
      // Last emission should be for 2027-01
      expect(emitted[emitted.length - 1][0]).toBe('2027-01')
    })

    it('emits handle-month-change with YYYY-MM when given object {year, month}', async () => {
      const wrapper = await mountComponent(CalendarPicker, {
        props: { date: '2026-03-30' },
        stores: { jumpday: createMockJumpdayStore() },
      })
      wrapper.vm.onMonthUpdate({ year: 2026, month: 4 })
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('handle-month-change')).toBeTruthy()
      expect(wrapper.emitted('handle-month-change')[0][0]).toBe('2026-04')
    })

    it('emits handle-month-change with YYYY-MM when given a YYYY-MM string', async () => {
      const wrapper = await mountComponent(CalendarPicker, {
        props: { date: '2026-03-30' },
        stores: { jumpday: createMockJumpdayStore() },
      })
      wrapper.vm.onMonthUpdate('2026-04')
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('handle-month-change')).toBeTruthy()
      expect(wrapper.emitted('handle-month-change')[0][0]).toBe('2026-04')
    })
  })

  describe('onDateSelection', () => {
    it('emits handle-date-selection with YYYY-MM-DD when given a Date object', async () => {
      const wrapper = await mountComponent(CalendarPicker, {
        props: { date: '2026-03-15' },
        stores: { jumpday: createMockJumpdayStore() },
      })
      // Use local-time Date constructor to avoid UTC timezone issues in tests
      wrapper.vm.onDateSelection(new Date(2026, 3, 15)) // April 15, local time
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('handle-date-selection')).toBeTruthy()
      expect(wrapper.emitted('handle-date-selection')[0][0]).toBe('2026-04-15')
    })

    it('emits handle-date-selection with YYYY-MM-DD when given a string', async () => {
      const wrapper = await mountComponent(CalendarPicker, {
        props: { date: '2026-03-15' },
        stores: { jumpday: createMockJumpdayStore() },
      })
      wrapper.vm.onDateSelection('2026-04-15')
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('handle-date-selection')).toBeTruthy()
      expect(wrapper.emitted('handle-date-selection')[0][0]).toBe('2026-04-15')
    })
  })
})
