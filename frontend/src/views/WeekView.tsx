import type * as api from '../api'
import { Consequences } from '../components/Consequences'
import { period } from '../format'

interface Props {
  data: api.Dataset
  absences: api.Absence[]
  activeTarget: string
  busy: boolean
  onRegisterAbsence: () => void
  onBeginShift: (shift: api.Shift) => void
  onReassess: () => void
}

export function WeekView({ data, absences, activeTarget, busy, onRegisterAbsence, onBeginShift, onReassess }: Props) {
  const start = (shiftId: string) => +new Date(data.shifts.find(s => s.id === shiftId)!.start)
  return <section className="panel">
    <div className="section-heading"><h2>Planlagt uke 5</h2>
      <button disabled={busy} onClick={onRegisterAbsence}>Registrer fravær</button></div>
    <p>Bemanning og regelkontroll er separate. Vaktens lås hindrer flytting, men hindrer ikke fravær.</p>
    {!data.coverage.length && <p>Ingen vakter i dette grunnlaget. Åpne Datagrunnlag.</p>}
    <div className="shift-list">{[...data.coverage].sort((a, b) => start(a.shift_id) - start(b.shift_id)).map(c => {
      const shift = data.shifts.find(s => s.id === c.shift_id)!
      const assignments = data.assignments.filter(a => a.shift_id === shift.id)
      const started = new Date(shift.start) <= new Date(data.assessment_time)
      const absent = (a: api.Assignment) => a.absent || absences.some(x => x.employee_id === a.employee_id && x.shift_id === a.shift_id)
      return <article className={`shift ${c.uncovered ? 'gap' : ''}`} key={shift.id}><h3>{shift.id}</h3><p>{period(shift)}</p>
        <p>Behov: {c.required} × {shift.required_skill} · tildelt: {c.assigned.join(', ') || 'Ingen'} · <strong>{c.uncovered} udekket</strong></p>
        <p>{assignments.map(a => `${a.employee_id}${a.locked ? ': låst tildeling' : ': ulåst'}${absent(a) ? ', fravær' : ''}`).join('; ')}</p>
        {started
          ? <p className="meta">Påbegynt vakt; kan ikke velges som nytt fravær eller flyttes.</p>
          : <button className="secondary" disabled={busy} onClick={() => onBeginShift(shift)}>Åpne fravær for {shift.id}</button>}
      </article>
    })}</div>
    <details><summary>Kontroll av nåværende bemanning</summary><Consequences items={data.current_controls} /></details>
    {activeTarget && <button className="secondary" onClick={onReassess}>Vurder gjeldende målskift på nytt</button>}
  </section>
}
