import type * as api from '../api'
import { explainWeek } from '../api'
import { ContextExplanation } from '../components/ContextExplanation'
import { RosterControl } from '../components/RosterControl'
import { ShiftDescription } from '../components/ShiftType'
import { basisKey } from '../session'
import { RosterCalendar } from '../WeekCalendar'

interface Props {
  data: api.Dataset
  today: string
  absences: api.Absence[]
  activeTarget: string
  activeShiftStatus?: string
  newlyCovered: string[]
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
  const covered = required - uncovered
  return <div className="week-coverage" data-uncovered={uncovered > 0}>
    <ContextExplanation key={basisKey(basis, '')}
      title={draft ? 'Forklaring av turnusforslaget' : 'Forklaring av ukeplanen'}
      label={draft ? 'Si mer om turnusforslaget' : 'Si mer om ukeplanen'}
      summary={<>
        <strong>{covered} av {required}</strong> vaktplasser dekket
        {uncovered > 0 && <span className="week-coverage-gap"> · {uncovered} udekket</span>}
        {required > 0 && <progress aria-hidden="true" max={required} value={covered} />}
      </>}
      request={() => explainWeek(basis)} />
  </div>
}

export function WeekView({ data, today, absences, activeTarget, activeShiftStatus, newlyCovered, busy, calendarStatus, draft, onRegisterAbsence, onBeginShift, onCompareShift,
  onReassess, onGenerate, onUseDraft, onDiscardDraft, onRefreshCalendar }: Props) {
  const name = (id: string) => data.employees.find(person => person.id === id)?.name || id
  const draftName = (id: string) => draft?.employees.find(person => person.id === id)?.name || id
  const canDraft = data.dataset.id === 'fjordglott' && absences.length === 0
  const draftUncovered = draft?.coverage.reduce((sum, row) => sum + row.uncovered, 0) ?? 0
  const draftHasShifts = draft?.coverage.some(row => row.required > 0)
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
      <div className="week-draft-heading">
        <h3 id="week-draft-title" tabIndex={-1}>Forslag til ukeplan</h3>
        <span className="badge draft-badge">Utkast</span>
      </div>
      <p className="meta">Versjon {draft.dataset.version}</p>
      {draftHasShifts ? <p className="outcome-feedback" data-feedback={draftUncovered ? 'warning' : 'success'}>
        {draftUncovered ? `${draftUncovered} ${draftUncovered === 1 ? 'vaktplass står udekket' : 'vaktplasser står udekket'} i forslaget.` : 'Alle vaktplasser er dekket i forslaget.'}
      </p> : <p className="outcome-feedback" data-feedback="warning">Ingen vaktplasser i forslaget.</p>}
      <p>Forslaget fordeler bemanning på framtidige vakter etter tur og beholder låste tildelinger.
        {draftUncovered > 0 && ' En annen fordeling kan dekke flere plasser.'}</p>
      <ul>{draft.coverage.map(row => {
        const shift = draft.shifts.find(item => item.id === row.shift_id)
        return <li key={row.shift_id}>{shift && <ShiftDescription shift={shift} />} · {row.assigned.map(draftName).join(', ') || 'Ingen tildelt'}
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
        activeShiftId={activeTarget} activeShiftStatus={activeShiftStatus} newlyCovered={newlyCovered} onAbsence={onBeginShift} onCompare={onCompareShift} />
      : <p>Ingen vakter i dette grunnlaget. Åpne Datagrunnlag.</p>}
    {activeTarget && <button className="secondary" disabled={busy} onClick={onReassess}>Vurder gjeldende målskift på nytt</button>}
    <RosterControl data={data} absences={absences} status={calendarStatus} busy={busy} onRefresh={onRefreshCalendar} />
  </section>
}
