import type * as api from '../api'
import { calendarPeriod, localDay, shiftDay, shiftDescription, shiftTime, visibleShiftIds } from '../calendarDates'
import WeekCalendar from '../WeekCalendar'

export type AbsencePreview = Awaited<ReturnType<typeof api.previewAbsence>>

interface Props {
  data: api.Dataset
  today: string
  compact: boolean
  busy: boolean
  formErrors: Record<string, string>
  employee: string
  startShift: string
  days: string
  chosenTarget: string
  preview: AbsencePreview | null
  previewError: string
  onEmployee: (value: string) => void
  onStartShift: (value: string) => void
  onDays: (value: string) => void
  onTarget: (value: string) => void
  onSubmit: (quick: boolean) => void
  onRetryPreview: () => void
}

export function AbsenceView(props: Props) {
  const { data, today, compact, busy, formErrors, employee, startShift, days, chosenTarget, preview, previewError } = props
  const chosenStart = data.shifts.find(s => s.id === startShift)
  const shownIds = visibleShiftIds(data.shifts, data.dataset.family_id)
  const describe = (shift: api.Shift) => [shiftDescription(shift), shownIds.has(shift.id) ? shift.id : ''].filter(Boolean).join(' · ')
  const targetCoverage = data.coverage.find(row => row.shift_id === chosenTarget)
  const startShifts = data.shifts
    .filter(s => data.assignments.some(a => a.employee_id === employee && a.shift_id === s.id))
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
  return <section className="panel"><h2>Ett målskift om gangen</h2>
    <p id="absence-help">Velg personen som er fraværende og en startvakt i kalenderen. Perioden regnes i kalenderdager fra startvakten.</p>
    {Object.keys(formErrors).length > 0 && <div id="form-errors" className="error" role="alert" tabIndex={-1}><p>Rett feltene:</p>
      <ul>{Object.entries(formErrors).map(([field, text]) => <li key={field}><a href={`#${field}`}>{text}</a></li>)}</ul></div>}
    <form noValidate onSubmit={e => { e.preventDefault(); props.onSubmit(true) }}>
      <label htmlFor="employee">Ansatt</label>
      <select id="employee" value={employee} disabled={busy} aria-invalid={!!formErrors.employee}
        aria-describedby="employee-error absence-help" onChange={e => props.onEmployee(e.target.value)}>
        <option value="">Velg ansatt</option>{data.employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
      <p id="employee-error" className="field-error">{formErrors.employee}</p>

      <fieldset id="startShift" className="start-calendar" tabIndex={-1} aria-invalid={!!formErrors.startShift}
        aria-describedby="startShift-error"><legend>Startvakt</legend>
        {chosenStart && <p className="calendar-selection"><strong>Valgt startvakt</strong><br />{describe(chosenStart)}</p>}
        {startShifts.length ? <WeekCalendar key={employee} label="Kalender for startvakt" anchor={localDay(data.week_start)} today={today}
          focusDay={localDay(chosenStart?.start ?? startShifts[0].start)} entries={startShifts.map(shift => ({ shift }))}
          bounds={{ first: localDay(startShifts[0].start), last: localDay(startShifts[startShifts.length - 1].start) }}
          renderMobileDay={compact ? entries => <>
            <label htmlFor="compact-start-shift">Velg startvakt</label>
            <select id="compact-start-shift" className="calendar-select" disabled={busy}
              value={entries.some(({ shift }) => shift.id === startShift) ? startShift : ''}
              onChange={event => props.onStartShift(event.target.value)}>
              <option value="" disabled>Velg vakt</option>
              {entries.map(({ shift }) => <option key={shift.id} value={shift.id}>
                {shiftTime(shift)} · {shift.required_skill}{shownIds.has(shift.id) && ` · ${shift.id}`}
              </option>)}
            </select>
          </> : undefined}
          renderShift={shift => <button type="button" className="start-card" key={shift.id} data-shift-id={shift.id}
            aria-pressed={startShift === shift.id} disabled={busy} onClick={() => props.onStartShift(shift.id)}>
            <strong>{shiftTime(shift)}</strong><span>{shift.required_skill}{shownIds.has(shift.id) && ` · ${shift.id}`}</span><span className="visually-hidden">{shiftDay(shift)}</span>
            {startShift === shift.id && <small>Valgt startvakt</small>}
          </button>} /> : <p>{employee ? 'Denne ansatte har ingen vakter i planen.' : 'Velg en ansatt for å se vaktene.'}</p>}
        <p id="startShift-error" className="field-error">{formErrors.startShift}</p>
      </fieldset>

      <label htmlFor="days">Kalenderdager</label>
      <input id="days" type="number" min="1" step="1" value={days} disabled={busy} aria-invalid={!!formErrors.days}
        aria-describedby="days-error" onChange={e => props.onDays(e.target.value)} />
      <p id="days-error" className="field-error">{formErrors.days}</p>

      <fieldset id="target" tabIndex={-1} aria-invalid={!!formErrors.target} aria-describedby="target-error">
        <legend>Berørte vakter · velg ett målskift</legend>
        <div aria-live="polite">{targetCoverage && <p className="calendar-selection"><strong>Bemanning ved simulert fravær</strong><br />
          {targetCoverage.assigned.length} av {targetCoverage.required} → {targetCoverage.assigned.length - Number(targetCoverage.assigned.includes(employee))} av {targetCoverage.required}</p>}</div>
        {preview ? <><p className="meta">Periode {calendarPeriod(preview.start, preview.end)}</p>
          {preview.affected.length ? preview.affected.map(item => <label className="radio-row target-card" key={item.shift.id}>
            <input type="radio" name="target" value={item.shift.id} disabled={!item.eligible || busy}
              checked={chosenTarget === item.shift.id} onChange={() => props.onTarget(item.shift.id)} />
            <span>{describe(item.shift)}{item.limitation && <span className="meta">{item.limitation}</span>}</span>
          </label>) : <p>Ingen vakter overlapper perioden. Velg en annen startvakt.</p>}</>
          : previewError
            ? <><p>{previewError}</p><button type="button" className="secondary" disabled={busy} onClick={props.onRetryPreview}>Hent berørte vakter på nytt</button></>
            : <p>Velg gyldige felt for å vise berørte vakter.</p>}
      </fieldset>
      <p id="target-error" className="field-error">{formErrors.target}</p>
      <div className="actions">
        <button disabled={busy} type="submit">Marker fravær på vakta</button>
        <button disabled={busy} className="secondary" type="button" onClick={() => props.onSubmit(false)}>Simuler fravær</button>
      </div>
    </form>
  </section>
}
