import { useId, useState, type ReactNode } from 'react'
import type { Absence, Dataset, Shift } from './api'
import { addDays, dateRange, daysBetween, fullDay, lastCoveredDay, localDay, midnight, shiftDescription, shiftTime, visibleShiftIds, weekday, weekOf } from './calendarDates'
import { ShiftType } from './components/ShiftType'

export interface CalendarEntry {
  shift: Shift
  day?: string
  openPlaces?: number
}

export default function WeekCalendar({ label, anchor, focusDay, today, entries, bounds, endDay, renderShift }: {
  label: string
  anchor: string
  focusDay: string
  today: string
  entries: CalendarEntry[]
  bounds?: { first: string; last: string }
  endDay?: string
  renderShift: (shift: Shift, day: string) => ReactNode
}) {
  const id = useId()
  const [selection, setSelection] = useState<{ focus: string; week: string; day: string }>()
  const initialWeek = bounds ? weekOf(focusDay, anchor) : anchor
  const initialDay = focusDay >= initialWeek && focusDay <= (endDay ?? addDays(initialWeek, 6)) ? focusDay : initialWeek
  const { week, day } = selection?.focus === focusDay ? selection : { week: initialWeek, day: initialDay }
  const lastDay = endDay ?? addDays(week, 6)
  const days = daysBetween(week, lastDay)
  const shiftsByDay = new Map<string, CalendarEntry[]>()
  for (const entry of entries) {
    const key = entry.day ?? localDay(entry.shift.start)
    const shifts = shiftsByDay.get(key) ?? []
    shifts.push(entry)
    shiftsByDay.set(key, shifts)
  }
  const calendarDays = days.map(key => {
    const shifts = shiftsByDay.get(key) ?? []
    const open = shifts.reduce((count, entry) => count + (entry.openPlaces ?? 0), 0)
    return { key, date: midnight(key), shifts, open }
  })

  function changeWeek(offset: number) {
    const nextWeek = addDays(week, offset * 7)
    const firstDay = daysBetween(nextWeek, addDays(nextWeek, 6)).find(key => shiftsByDay.has(key))
    setSelection({ focus: focusDay, week: nextWeek, day: firstDay ?? nextWeek })
  }

  return <section className="week-calendar" aria-label={label}>
    <div className="calendar-top">
      <p className="calendar-range" aria-live="polite">{dateRange(week, lastDay)}</p>
      {bounds && <div className="calendar-arrows">
        <button type="button" className="secondary" aria-label="Forrige uke" disabled={week <= weekOf(bounds.first, anchor)} onClick={() => changeWeek(-1)}>‹</button>
        <button type="button" className="secondary" aria-label="Neste uke" disabled={week >= weekOf(bounds.last, anchor)} onClick={() => changeWeek(1)}>›</button>
      </div>}
    </div>
    <div className="calendar-day-picker" role="group" aria-label="Velg dag i uka">
      {calendarDays.map(({ key, date, shifts, open }) =>
        <button key={key} type="button" aria-pressed={day === key} aria-current={key === today ? 'date' : undefined}
          aria-controls={`${id}-${key}`} aria-describedby={`${id}-${key}-count`}
          data-day={key} data-open-places={open > 0} onClick={() => setSelection({ focus: focusDay, week, day: key })}>
          <span>{weekday.format(date).replace('.', '')}</span><strong>{date.getUTCDate()}</strong>
          <small aria-hidden="true">{shifts.length || '–'}{open > 0 && <b className="calendar-warning">!</b>}</small>
          <span hidden id={`${id}-${key}-count`}>{fullDay.format(date)}, {shifts.length} {shifts.length === 1 ? 'vakt' : 'vakter'}{open > 0 && `, ${open} udekket`}</span>
          {key === today && <span className="calendar-today-label">I dag</span>}
        </button>)}
    </div>
    <div className="calendar-grid">
      {calendarDays.map(({ key, date, shifts, open }) =>
        <section className="calendar-day" key={key} id={`${id}-${key}`} data-active={day === key} data-today={key === today} aria-label={fullDay.format(date)}>
          <div className="calendar-day-heading">
            <h3><time dateTime={key}>{fullDay.format(date)}</time></h3>
            {key === today && <span className="calendar-day-today">I dag</span>}
          </div>
          {open > 0 && <p className="calendar-day-gap">{open} {open === 1 ? 'udekket plass' : 'udekkede plasser'}</p>}
          {shifts.length ? shifts.map(({ shift }) => renderShift(shift, key)) : <p className="calendar-empty">Ingen vakter</p>}
        </section>)}
    </div>
  </section>
}

export function RosterCalendar({ data, today, absences, name, busy, activeShiftId, activeShiftStatus, newlyCovered, onAbsence, onCompare }: {
  data: Dataset
  today: string
  absences: Absence[]
  name: (id: string) => string
  busy: boolean
  activeShiftId: string
  activeShiftStatus?: string
  newlyCovered: string[]
  onAbsence: (shift: Shift) => void
  onCompare: (shift: Shift) => void
}) {
  const anchor = localDay(data.week_start)
  const endDay = lastCoveredDay(data.week_end)
  const coverage = new Map(data.coverage.map(row => [row.shift_id, row]))
  const shownIds = visibleShiftIds(data.shifts, data.dataset.family_id)
  const entries = data.shifts.filter(shift => coverage.has(shift.id))
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
    .flatMap(shift => {
      const from = localDay(shift.start)
      const to = lastCoveredDay(shift.end)
      return daysBetween(from < anchor ? anchor : from, to > endDay ? endDay : to)
        .map(day => ({ shift, day, openPlaces: coverage.get(shift.id)?.uncovered }))
    })

  const focused = entries.find(entry => entry.shift.id === activeShiftId) ?? entries.find(entry => entry.openPlaces)
  const focusDay = focused?.day ?? (today >= anchor && today <= endDay ? today : localDay(data.assessment_time))
  return <WeekCalendar label="Vaktkalender" anchor={anchor} endDay={endDay} focusDay={focusDay} today={today} entries={entries} renderShift={(shift, day) => {
    const row = coverage.get(shift.id)!
    const assignments = data.assignments.filter(item => item.shift_id === shift.id)
    const isAbsent = (item: typeof assignments[number]) => item.absent || absences.some(
      absence => absence.shift_id === shift.id && absence.employee_id === item.employee_id,
    )
    const started = +new Date(shift.start) <= +new Date(data.assessment_time)
    const insideWeek = +new Date(shift.start) >= +new Date(data.week_start) && +new Date(shift.start) < +new Date(data.week_end)
    const continued = day !== localDay(shift.start)
    const actionable = !started && insideWeek && !continued
    const idLabel = shownIds.has(shift.id) ? shift.id : ''
    const description = [shiftDescription(shift), idLabel].filter(Boolean).join(' · ')
    const compare = row.uncovered === 1 || (row.uncovered === 0 && assignments.some(isAbsent))
    const outcome = actionable && shift.id === activeShiftId ? activeShiftStatus : undefined
    const compareLabel = outcome ? 'Si mer om fraværet' : row.uncovered ? 'Finn alternativer' : 'Se vurdering'
    const justCovered = !continued && row.uncovered === 0 && newlyCovered.includes(shift.id)
    return <article className={`calendar-shift${row.uncovered ? ' calendar-gap' : ''}`} key={shift.id} data-shift-id={shift.id} data-continues={continued}
      data-newly-covered={justCovered || undefined}>
      <div className="calendar-shift-heading">
        <time dateTime={shift.start}>{shiftTime(shift)}</time>
        <h4><ShiftType skill={shift.required_skill} />{idLabel && ` · ${idLabel}`}</h4>
      </div>
      {continued && <p className="meta calendar-past">Fortsetter fra forrige dag</p>}
      <p className="calendar-coverage"><strong>{row.uncovered ? `${row.uncovered} udekket` : 'Bemannet'}</strong><span> · {row.assigned.length} av {row.required}</span></p>
      <ul className="calendar-people">
        {row.assigned.map(person => <li key={person}>{name(person)}<small>{assignments.find(a => a.employee_id === person)?.locked ? 'Låst tildeling' : 'Ulåst tildeling'}</small></li>)}
        {assignments.filter(isAbsent).map(a => <li className="calendar-absent" key={a.id}>{name(a.employee_id)}<small>Fravær · {a.locked ? 'låst tildeling' : 'ulåst tildeling'}</small></li>)}
      </ul>
      {outcome && <p className="calendar-outcome">{outcome}</p>}
      {actionable && (compare || outcome) && <button type="button" className="secondary" disabled={busy}
        aria-label={`${compareLabel} for ${description}`} onClick={() => onCompare(shift)}>{compareLabel}</button>}
      {actionable && row.assigned.length > 0 && <button type="button" className="secondary" disabled={busy}
        aria-label={`Åpne fravær for vakten ${description}`} onClick={() => onAbsence(shift)}>Åpne fravær</button>}
      {started && !continued && <p className="meta calendar-past">Påbegynt eller avsluttet</p>}
    </article>
  }} />
}
