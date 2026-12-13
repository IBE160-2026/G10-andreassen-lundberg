import type * as api from '../api'
import { explainWeek } from '../api'
import { shiftDescription } from '../calendarDates'
import { Consequences } from '../components/Consequences'
import { ContextExplanation } from '../components/ContextExplanation'
import { personNamer } from '../format'
import { basisKey } from '../session'
import { RosterCalendar } from '../WeekCalendar'

interface Props {
  data: api.Dataset
  today: string
  absences: api.Absence[]
  activeTarget: string
  activeShiftStatus?: string
  busy: boolean
  calendarStatus?: 'loading' | 'error'
  draft: api.Dataset | null
  onRegisterAbsence: () => void
  onBeginShift: (shift: api.Shift) => void
  onCompareShift: (shift: api.Shift) => void
  onReassess: () => void
  onGenerate: () => void
  onUseDraft: () => void
  onDiscardDraft: () => void
  onRefreshCalendar: () => void
}

function WeekExplanation({ data, absences = [], draft = false }: { data: api.Dataset; absences?: api.Absence[]; draft?: boolean }) {
  const basis = { dataset_id: data.dataset.id, version: data.dataset.version, absences }
  const required = data.coverage.reduce((sum, row) => sum + row.required, 0)
  const uncovered = data.coverage.reduce((sum, row) => sum + row.uncovered, 0)
  return <ContextExplanation key={basisKey(basis, '')}
    title={draft ? 'Forklaring av turnusforslaget' : 'Forklaring av ukeplanen'}
    label={draft ? 'Si mer om turnusforslaget' : 'Si mer om ukeplanen'}
    summary={`${required - uncovered} av ${required} vaktplasser dekket.${uncovered ? ` ${uncovered} gjenstår.` : ''}`}
    request={() => explainWeek(basis)} />
}

export function WeekView({ data, today, absences, activeTarget, activeShiftStatus, busy, calendarStatus, draft, onRegisterAbsence, onBeginShift, onCompareShift,
  onReassess, onGenerate, onUseDraft, onDiscardDraft, onRefreshCalendar }: Props) {
  const name = (id: string) => data.employees.find(person => person.id === id)?.name || id
  const draftName = (id: string) => draft?.employees.find(person => person.id === id)?.name || id
  const canDraft = data.dataset.id === 'fjordglott' && absences.length === 0
  return <section className="panel week-panel">
    <div className="section-heading">
      <h2>Vaktplan</h2>
      <div className="week-actions">
        <button disabled={busy} onClick={onRegisterAbsence}>Registrer fravær</button>
        {canDraft && !draft && <button className="secondary" id="generate-week" disabled={busy}
          onClick={onGenerate}>Lag turnusforslag</button>}
      </div>
    </div>
    {canDraft && draft && <section className="inset week-draft" aria-labelledby="week-draft-title">
      <h3 id="week-draft-title" tabIndex={-1}>Forslag til ukeplan</h3>
      <p>Versjon {draft.dataset.version} · {draft.coverage.reduce((sum, row) => sum + row.uncovered, 0)} udekkede plasser.</p>
      <p>Forslaget fordeler bemanning på framtidige vakter etter tur og beholder låste tildelinger.
        En annen fordeling kan dekke flere plasser.</p>
      <ul>{draft.coverage.map(row => {
        const shift = draft.shifts.find(item => item.id === row.shift_id)
        return <li key={row.shift_id}>{shift && shiftDescription(shift)} · {row.assigned.map(draftName).join(', ') || 'Ingen tildelt'}
          {row.uncovered > 0 && ` · ${row.uncovered} udekket`}</li>
      })}</ul>
      <WeekExplanation data={draft} draft />
      <div className="actions">
        <button disabled={busy} onClick={onUseDraft}>Bruk ukeplan i demoen</button>
        <button className="secondary" disabled={busy} onClick={onDiscardDraft}>Forkast forslag</button>
      </div>
    </section>}
    {!!data.coverage.length && <WeekExplanation data={data} absences={absences} />}
    {data.coverage.length
      ? <RosterCalendar key={data.dataset.id} data={data} today={today} absences={absences} name={name} busy={busy}
        activeShiftId={activeTarget} activeShiftStatus={activeShiftStatus} onAbsence={onBeginShift} onCompare={onCompareShift} />
      : <p>Ingen vakter i dette grunnlaget. Åpne Datagrunnlag.</p>}
    {activeTarget && <button className="secondary" disabled={busy} onClick={onReassess}>Vurder gjeldende målskift på nytt</button>}
    <details><summary>Kontroll av nåværende bemanning</summary>
      {calendarStatus === 'loading' && <p>Oppdaterer regelkontroll for kalenderen …</p>}
      {calendarStatus === 'error' && <p>Regelkontrollen for kalenderen kunne ikke oppdateres. <button className="secondary" disabled={busy} onClick={onRefreshCalendar}>Oppdater regelkontroll</button></p>}
      {!calendarStatus && <Consequences items={data.current_controls} name={personNamer(data.employees)} />}
    </details>
  </section>
}
