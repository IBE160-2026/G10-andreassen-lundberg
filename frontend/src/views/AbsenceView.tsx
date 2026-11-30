import type * as api from '../api'
import { period } from '../format'

export type AbsencePreview = Awaited<ReturnType<typeof api.previewAbsence>>

interface Props {
  data: api.Dataset
  busy: boolean
  formErrors: Record<string, string>
  employee: string
  startShift: string
  days: string
  targetDraft: string
  preview: AbsencePreview | null
  previewError: string
  onEmployee: (value: string) => void
  onStartShift: (value: string) => void
  onDays: (value: string) => void
  onTarget: (value: string) => void
  onSubmit: () => void
  onRetryPreview: () => void
}

export function AbsenceView(props: Props) {
  const { data, busy, formErrors, employee, startShift, days, targetDraft, preview, previewError } = props
  const chosenTarget = targetDraft || preview?.affected.find(a => a.eligible)?.shift.id
  const startShifts = data.shifts
    .filter(s => data.assignments.some(a => a.employee_id === employee && a.shift_id === s.id))
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
  return <section className="panel"><h2>Ett målskift om gangen</h2>
    <p id="absence-help">Velg én vakt å undersøke. Dagene viser en periode, ikke kjent fraværsvarighet.</p>
    {Object.keys(formErrors).length > 0 && <div id="form-errors" className="error" role="alert" tabIndex={-1}><p>Rett feltene:</p>
      <ul>{Object.entries(formErrors).map(([field, text]) => <li key={field}><a href={`#${field}`}>{text}</a></li>)}</ul></div>}
    <form noValidate onSubmit={e => { e.preventDefault(); props.onSubmit() }}>
      <label htmlFor="employee">Ansatt</label>
      <select id="employee" value={employee} disabled={busy} aria-invalid={!!formErrors.employee}
        aria-describedby="employee-error absence-help" onChange={e => props.onEmployee(e.target.value)}>
        <option value="">Velg ansatt</option>{data.employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
      <p id="employee-error" className="field-error">{formErrors.employee}</p>

      <label htmlFor="startShift">Startvakt</label>
      <select id="startShift" value={startShift} disabled={busy} aria-invalid={!!formErrors.startShift}
        aria-describedby="startShift-error" onChange={e => props.onStartShift(e.target.value)}>
        <option value="">Velg startvakt</option>
        {startShifts.map(s => <option key={s.id} value={s.id}>{s.id} · {period(s)}</option>)}</select>
      <p id="startShift-error" className="field-error">{formErrors.startShift}</p>

      <label htmlFor="days">Kalenderdager</label>
      <input id="days" type="number" min="1" step="1" value={days} disabled={busy} aria-invalid={!!formErrors.days}
        aria-describedby="days-error" onChange={e => props.onDays(e.target.value)} />
      <p id="days-error" className="field-error">{formErrors.days}</p>

      <fieldset id="target" aria-invalid={!!formErrors.target} aria-describedby="target-error">
        <legend>Berørte vakter · velg ett målskift</legend>
        {preview ? <><p>Periode: {period(preview)} · Europe/Oslo</p>
          {preview.affected.length ? preview.affected.map(item => <label className="radio-row" key={item.shift.id}>
            <input type="radio" name="target" value={item.shift.id} disabled={!item.eligible || busy}
              checked={chosenTarget === item.shift.id} onChange={() => props.onTarget(item.shift.id)} />
            <span>{item.shift.id} · {period(item.shift)}{item.limitation && <span className="meta">{item.limitation}</span>}</span>
          </label>) : <p>Ingen vakter overlapper perioden. Velg en annen startvakt.</p>}</>
          : previewError
            ? <><p>{previewError}</p><button type="button" className="secondary" disabled={busy} onClick={props.onRetryPreview}>Hent berørte vakter på nytt</button></>
            : <p>Velg gyldige felt for å vise berørte vakter.</p>}
      </fieldset>
      <p id="target-error" className="field-error">{formErrors.target}</p>
      <button disabled={busy} type="submit">Simuler fravær</button>
    </form>
  </section>
}
