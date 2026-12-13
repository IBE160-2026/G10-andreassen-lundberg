import type { Shift } from './api'

const oslo = 'Europe/Oslo'
const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone: oslo, year: 'numeric', month: '2-digit', day: '2-digit' })
const clock = new Intl.DateTimeFormat('nb-NO', { timeZone: oslo, hour: '2-digit', minute: '2-digit' })
export const weekday = new Intl.DateTimeFormat('nb-NO', { timeZone: 'UTC', weekday: 'short' })
export const fullDay = new Intl.DateTimeFormat('nb-NO', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
export const shortDate = new Intl.DateTimeFormat('nb-NO', { timeZone: 'UTC', day: 'numeric', month: 'short' })
const endDate = new Intl.DateTimeFormat('nb-NO', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })
const dayMs = 86_400_000
export const midnight = (day: string) => new Date(`${day}T00:00:00Z`)
export const addDays = (day: string, days: number) => new Date(+midnight(day) + days * dayMs).toISOString().slice(0, 10)
export const localDay = (instant: string) => dateKey.format(new Date(instant)).padStart(10, '0')
export const localTime = (instant: string) => clock.format(new Date(instant))
export const lastCoveredDay = (end: string) => localDay(new Date(+new Date(end) - 1).toISOString())
export const daysBetween = (first: string, last: string) => Array.from(
  { length: (+midnight(last) - +midnight(first)) / dayMs + 1 }, (_, index) => addDays(first, index),
)
export const dateRange = (from: string, to: string) => from === to ? endDate.format(midnight(to))
  : `${shortDate.format(midnight(from))} – ${endDate.format(midnight(to))}`
export const calendarPeriod = (start: string, end: string) => dateRange(localDay(start), lastCoveredDay(end))
export const shiftDay = (shift: Shift) => fullDay.format(midnight(localDay(shift.start)))

export function shiftTime(shift: Shift) {
  const start = new Date(shift.start)
  const end = new Date(shift.end)
  const startDay = localDay(shift.start)
  const endDay = localDay(shift.end)
  if (startDay === endDay) return `${clock.format(start)}–${clock.format(end)}`
  return `${weekday.format(midnight(startDay))} ${clock.format(start)} – ${weekday.format(midnight(endDay))} ${clock.format(end)}`
}

export const shiftWhen = (shift: Shift) => `${shiftDay(shift)} kl. ${shiftTime(shift)}`
export const shiftDescription = (shift: Shift) => `${shift.required_skill}, ${shiftWhen(shift)}`

export function visibleShiftIds(shifts: Shift[], family: string): Set<string> {
  if (family !== 'fjordglott') return new Set(shifts.map(shift => shift.id))
  const examples = new Map<string, string>()
  const ambiguous = new Set<string>()
  for (const shift of shifts) {
    const label = shiftDescription(shift)
    const example = examples.get(label)
    if (example) { ambiguous.add(example); ambiguous.add(shift.id) }
    else examples.set(label, shift.id)
  }
  return ambiguous
}

export function weekOf(day: string, anchor: string) {
  return addDays(anchor, Math.floor((+midnight(day) - +midnight(anchor)) / (7 * dayMs)) * 7)
}
