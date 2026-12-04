import { useId, useState, type ReactNode } from 'react'
import type { Absence, Dataset, Shift } from './api'
import { addDays, dateRange, daysBetween, fullDay, lastCoveredDay, localDay, midnight, shiftDescription, shiftTime, visibleShiftIds, weekday, weekOf } from './calendarDates'

export interface CalendarEntry {
  shift: Shift
  day?: string
  openPlaces?: number
}

export default function WeekCalendar({ label, anchor, focusDay, today, entries, bounds, endDay, renderShift, renderMobileDay }: {
  label: string
  anchor: string
  focusDay: string
  today: string
  entries: CalendarEntry[]
  bounds?: { first: string; last: string }
  endDay?: string
  renderShift: (shift: Shift, day: string) => ReactNode
  renderMobileDay?: (entries: CalendarEntry[], day: string) => ReactNode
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

  function chooseWeek(nextWeek: string) {
    const firstDay = daysBetween(nextWeek, addDays(nextWeek, 6)).find(key => shiftsByDay.has(key))
    setSelection({ focus: focusDay, week: nextWeek, day: firstDay ?? nextWeek })
  }

  return <section className="week-calendar" aria-label={label}>
    <div className="calendar-top">
      <p className="calendar-range" aria-live="polite">{dateRange(week, lastDay)}</p>
      {bounds && !renderMobileDay && <div className="calendar-arrows">
        <button type="button" className="secondary" aria-label="Forrige uke" disabled={week <= weekOf(bounds.first, anchor)} onClick={() => chooseWeek(addDays(week, -7))}>‹</button>
        <button type="button" className="secondary" aria-label="Neste uke" disabled={week >= weekOf(bounds.last, anchor)} onClick={() => chooseWeek(addDays(week, 7))}>›</button>
      </div>}
    </div>
    {renderMobileDay ? <>
      {bounds && weekOf(bounds.first, anchor) !== weekOf(bounds.last, anchor) && <>
        <label htmlFor={`${id}-week`}>Velg uke</label>
        <select id={`${id}-week`} className="calendar-select" value={week} onChange={event => chooseWeek(event.target.value)}>
          {daysBetween(weekOf(bounds.first, anchor), weekOf(bounds.last, anchor)).filter((_, index) => index % 7 === 0).map(key =>
            <option key={key} value={key}>{dateRange(key, addDays(key, 6))}</option>)}
        </select>
      </>}
      <label htmlFor={`${id}-day`}>Velg dag</label>
      <select id={`${id}-day`} className="calendar-select" value={day}
        onChange={event => setSelection({ focus: focusDay, week, day: event.target.value })}>
        {days.map(key => {
          const uncovered = shiftsByDay.get(key)?.reduce((count, entry) => count + (entry.openPlaces ?? 0), 0) ?? 0
          return <option key={key} value={key}>{key === today && 'I dag · '}{fullDay.format(midnight(key))}
            {uncovered > 0 && ` · ${uncovered} udekket`}</option>
        })}
      </select>
    </> : <div className="calendar-day-picker" role="group" aria-label="Velg dag i uka">
      {days.map(key => {
        const date = midnight(key)
        const shifts = shiftsByDay.get(key) ?? []
        const open = shifts.reduce((count, entry) => count + (entry.openPlaces ?? 0), 0)
        return <button key={key} type="button" aria-pressed={day === key} aria-current={key === today ? 'date' : undefined}
          aria-controls={`${id}-${key}`} aria-describedby={`${id}-${key}-count`}
          data-day={key} data-open-places={open > 0} onClick={() => setSelection({ focus: focusDay, week, day: key })}>
          <span>{weekday.format(date).replace('.', '')}</span><strong>{date.getUTCDate()}</strong>
          <small aria-hidden="true">{shifts.length || '–'}{open > 0 && <b className="calendar-warning">!</b>}</small>
          <span hidden id={`${id}-${key}-count`}>{fullDay.format(date)}, {shifts.length} {shifts.length === 1 ? 'vakt' : 'vakter'}{open > 0 && `, ${open} udekket`}</span>
          {key === today && <span className="calendar-today-label">I dag</span>}
        </button>
      })}
    </div>}
    <div className="calendar-grid">
      {(renderMobileDay ? [day] : days).map(key => {
        const date = midnight(key)
        const shifts = shiftsByDay.get(key) ?? []
        return <section className="calendar-day" key={key} id={`${id}-${key}`} data-active={day === key} aria-label={fullDay.format(date)}>
          <h3>{key === today && 'I dag · '}<time dateTime={key}>{fullDay.format(date)}</time></h3>
          {shifts.length ? renderMobileDay ? renderMobileDay(shifts, key) : shifts.map(({ shift }) => renderShift(shift, key))
            : <p className="calendar-empty">Ingen vakter</p>}
        </section>
      })}
    </div>
  </section>
}

export function RosterCalendar({ data, today, compact, absences, name, busy, activeShiftId, onAbsence, onCompare }: {
  data: Dataset
  today: string
  compact: boolean
  absences: Absence[]
  name: (id: string) => string
  busy: boolean
  activeShiftId: string
  onAbsence: (shift: Shift) => void
  onCompare: (shift: Shift) => void
}) {
  const shiftPicker = useId()
  const [selectedShift, setSelectedShift] = useState('')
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
  function renderShift(shift: Shift, day: string) {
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
    const compareLabel = row.uncovered ? 'Finn alternativer' : 'Se vurdering'
    const compareAction = actionable && compare && <button type="button" className="secondary" disabled={busy}
      aria-label={`${compareLabel} for ${description}`} onClick={() => onCompare(shift)}>{compareLabel}</button>
    const absenceAction = actionable && row.assigned.length > 0 && <button type="button" className="secondary" disabled={busy}
      aria-label={`Åpne fravær for vakten ${description}`} onClick={() => onAbsence(shift)}>Åpne fravær</button>
    return <article className={`calendar-shift${row.uncovered ? ' calendar-gap' : ''}`} key={shift.id} data-shift-id={shift.id} data-continues={continued}>
      <time dateTime={shift.start}>{shiftTime(shift)}</time>
      <h4>{shift.required_skill}{idLabel && ` · ${idLabel}`}</h4>
      {continued && <p className="meta calendar-past">Fortsetter fra forrige dag</p>}
      <p className="calendar-coverage"><strong>{row.uncovered ? `${row.uncovered} udekket` : 'Bemannet'}</strong> · {row.assigned.length} av {row.required}</p>
      <ul className="calendar-people">
        {row.assigned.map(person => <li key={person}>{name(person)}<small>{assignments.find(a => a.employee_id === person)?.locked ? 'Låst tildeling' : 'Ulåst tildeling'}</small></li>)}
        {assignments.filter(isAbsent).map(a => <li className="calendar-absent" key={a.id}>{name(a.employee_id)}<small>Fravær · {a.locked ? 'låst tildeling' : 'ulåst tildeling'}</small></li>)}
      </ul>
      {compact && compareAction && absenceAction
        ? <details><summary>Handlinger for vakta</summary>{compareAction}{absenceAction}</details>
        : <>{compareAction}{absenceAction}</>}
      {started && !continued && <p className="meta calendar-past">Påbegynt eller avsluttet</p>}
    </article>
  }

  function renderMobileDay(shifts: CalendarEntry[], day: string) {
    const selected = shifts.find(({ shift }) => shift.id === selectedShift)
      ?? shifts.find(({ shift }) => shift.id === activeShiftId)
      ?? shifts.find(entry => entry.openPlaces)
      ?? shifts[0]
    return <>
      {shifts.length > 1 && <>
        <label htmlFor={shiftPicker}>Velg vakt</label>
        <select id={shiftPicker} className="calendar-select" value={selected.shift.id} disabled={busy}
          onChange={event => setSelectedShift(event.target.value)}>
          {shifts.map(({ shift, openPlaces }) => <option key={shift.id} value={shift.id}>
            {shiftTime(shift)} · {shift.required_skill}{shownIds.has(shift.id) && ` · ${shift.id}`}
            {!!openPlaces && ` · ${openPlaces} udekket`}
          </option>)}
        </select>
      </>}
      {renderShift(selected.shift, day)}
    </>
  }

  return <WeekCalendar label="Vaktkalender" anchor={anchor} endDay={endDay} focusDay={focusDay} today={today}
    entries={entries} renderShift={renderShift} renderMobileDay={compact ? renderMobileDay : undefined} />
}
