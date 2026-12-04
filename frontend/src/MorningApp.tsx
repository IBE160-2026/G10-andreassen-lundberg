import { useEffect, useRef, useState } from 'react'
import * as api from './api'
import { fullDay, lastCoveredDay, localDay, midnight, shiftTime } from './calendarDates'
import { errorMessage } from './format'

const morningDataset = 'fjordglott-morgen'
type MorningView = 'today' | 'absence' | 'replacement'
type MorningCase = {
  input: api.EvaluationInput
  employee: string
  shift: api.Shift
  result?: api.Evaluation
  declined: string[]
  response: 'idle' | 'waiting' | 'accepted'
}

function replacementFor(item: MorningCase | null) {
  return item?.result?.alternatives.find(alternative => alternative.selectable && alternative.kind === 'direkte' &&
    !item.declined.includes(alternative.candidate_id))
}

export function MorningApp({ today, preview, onExit }: { today: string; preview: boolean; onExit?: () => void }) {
  const [reload, setReload] = useState(0)
  const [snapshot, setSnapshot] = useState<{ day: string; data: api.Dataset } | null>(null)
  const [view, setView] = useState<MorningView>('today')
  const [employee, setEmployee] = useState('')
  const [shiftChoice, setShiftChoice] = useState('')
  const [absences, setAbsences] = useState<api.Absence[]>([])
  const [activeCase, setActiveCase] = useState<MorningCase | null>(null)
  const [busy, setBusy] = useState('Laster dagens bemanning …')
  const [failure, setFailure] = useState<{ message: string; expired: boolean } | null>(null)
  const loaded = useRef('')
  const requestId = useRef(0)
  const menu = useRef<HTMLDetailsElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const key = `${today}:${reload}`
    if (loaded.current === key) return
    const id = ++requestId.current
    const controller = new AbortController()
    setBusy('Laster dagens bemanning …'); setFailure(null)
    api.fetchDataset(morningDataset, controller.signal).then(result => {
      if (controller.signal.aborted || id !== requestId.current) return
      loaded.current = key
      setSnapshot({ day: today, data: result }); setView('today'); setAbsences([]); setActiveCase(null); setEmployee(''); setShiftChoice('')
    }).catch(error => {
      if (!controller.signal.aborted && id === requestId.current) setFailure({ message: errorMessage(error), expired: true })
    }).finally(() => { if (!controller.signal.aborted && id === requestId.current) setBusy('') })
    return () => controller.abort()
  }, [today, reload])

  const data = snapshot?.day === today ? snapshot.data : null
  const day = data ? localDay(data.assessment_time) : today
  const coverage = new Map(data?.coverage.map(row => [row.shift_id, row]))
  const shifts = data?.shifts.filter(shift => coverage.has(shift.id) && localDay(shift.start) <= day && lastCoveredDay(shift.end) >= day)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start)) ?? []
  const shiftsFor = (person: string) => shifts.filter(shift => coverage.get(shift.id)?.assigned.includes(person))
  const people = data?.employees.filter(person => shiftsFor(person.id).length)
    .sort((a, b) => a.name.localeCompare(b.name, 'nb-NO')) ?? []
  const eligibleShifts = (person: string) => shiftsFor(person).filter(shift =>
    localDay(shift.start) === day && !!data && +new Date(shift.start) > +new Date(data.assessment_time))
  const eligiblePeople = people.filter(person => eligibleShifts(person.id).length)
  const options = eligibleShifts(employee)
  const target = options.find(shift => shift.id === shiftChoice) ?? (options.length === 1 ? options[0] : undefined)
  const name = (id: string) => data?.employees.find(person => person.id === id)?.name ?? id
  const candidate = replacementFor(activeCase)
  const needsResponse = activeCase && activeCase.response !== 'accepted' && (!activeCase.result || !!candidate)
  const canAct = !busy && !failure?.expired
  const go = (next: MorningView) => {
    if (menu.current) menu.current.open = false
    setView(next)
    requestAnimationFrame(() => title.current?.focus())
  }

  function reportFailure(error: unknown) {
    setFailure({ message: errorMessage(error), expired: error instanceof api.ApiError && error.status === 409 })
  }

  async function findReplacement(item: MorningCase, id: number) {
    setBusy('Ser etter direkte erstatter …'); setFailure(null)
    try {
      const result = await api.evaluate(item.input)
      if (id === requestId.current) setActiveCase({ ...item, result })
    } catch (error) { if (id === requestId.current) reportFailure(error) }
    finally { if (id === requestId.current) setBusy('') }
  }

  async function registerAbsence() {
    if (!data || !target || !canAct) return
    const id = ++requestId.current
    setBusy('Registrerer fravær …'); setFailure(null)
    const basis = { dataset_id: data.dataset.id, version: data.dataset.version, absences }
    try {
      const marked = await api.simulateAbsence(basis, { employee_id: employee, shift_id: target.id })
      if (id !== requestId.current) return
      const item: MorningCase = {
        input: { ...basis, absences: marked.absences, target_shift_id: target.id, search_limit: 0, criteria: ['P1'] },
        employee: name(employee), shift: target, declined: [], response: 'idle',
      }
      setSnapshot({ day: today, data: { ...data, coverage: marked.coverage } }); setAbsences(marked.absences); setActiveCase(item)
      go('replacement')
      await findReplacement(item, id)
    } catch (error) {
      if (id !== requestId.current) return
      reportFailure(error); setBusy('')
    }
  }

  function reply(accepted: boolean) {
    if (!activeCase || !candidate || !canAct) return
    setActiveCase(accepted ? { ...activeCase, response: 'accepted' } : {
      ...activeCase, response: 'idle', declined: [...activeCase.declined, candidate.candidate_id],
    })
    requestAnimationFrame(() => (document.getElementById(accepted ? 'morning-response' : 'morning-result') ?? title.current)?.focus())
  }

  return <div className={preview ? 'app-shell app-shell--mobile morning-app' : 'app-shell morning-app'} data-compact="true">
    <a className="skip" href="#morning-main">Hopp til innhold</a>
    <header className="app-header">
      <strong className="wordmark">VaktMatch</strong>
      <div className="app-dates"><strong>I dag · <time dateTime={day}>{fullDay.format(midnight(day))}</time></strong>
        <span className="meta">Fjordgløtt · simulert morgen kl. 06.30</span></div>
      <details className="mobile-menu" ref={menu}><summary>Meny</summary><nav aria-label="Morgenmeny">
        <button className="secondary" onClick={() => go('today')}>Dagens bemanning</button>
        {activeCase && <button className="secondary" onClick={() => go('replacement')}>Fravær og svar</button>}
        {onExit && <button className="secondary" onClick={() => { if (menu.current) menu.current.open = false; onExit() }}>Tilbake til fullversjon</button>}
      </nav></details>
    </header>
    <p className="demo-banner">Demo · syntetiske data</p>
    <main id="morning-main">
      <h1 id="morning-title" ref={title} tabIndex={-1}>{!data || view === 'today' ? 'På jobb i dag' : view === 'absence' ? 'Registrer fravær' : 'Direkte erstatter'}</h1>
      <p className="announcements" role="status">{busy}</p>
      {failure && <div className="error" role="alert"><p>{failure.message}</p>
        {failure.expired && <button className="secondary" disabled={!!busy} onClick={() => setReload(value => value + 1)}>Last inn dagens plan</button>}
      </div>}
      {data && view === 'today' && <section className="panel" aria-label="Dagens bemanning">
        {needsResponse
          ? <button className="morning-primary" onClick={() => go('replacement')}>Fortsett fraværet</button>
          : eligiblePeople.length > 0 && <button className="morning-primary" disabled={!canAct} onClick={() => {
            setEmployee(''); setShiftChoice(''); setFailure(null); go('absence')
          }}>Registrer fravær</button>}
        {shifts.length === 0 ? <p>Ingen planlagte vakter i dag.</p> : people.length === 0 ? <p>Ingen ansatte står på jobb i dag.</p> :
          <ul className="morning-people">{people.map(person => <li key={person.id}><strong>{person.name}</strong>
            {shiftsFor(person.id).map(shift => <span key={shift.id}>{shiftTime(shift)} · {shift.required_skill}</span>)}</li>)}</ul>}
        {absences.length > 0 && <p className="meta">Simulert fravær · {absences.map(absence => name(absence.employee_id)).join(', ')}</p>}
      </section>}
      {data && view === 'absence' && <form className="panel" onSubmit={event => { event.preventDefault(); void registerAbsence() }}>
        <label htmlFor="morning-employee">Hvem er borte?</label>
        <select id="morning-employee" value={employee} disabled={!canAct} onChange={event => { setEmployee(event.target.value); setShiftChoice('') }}>
          <option value="" disabled>Velg en som er satt opp i dag</option>
          {eligiblePeople.map(person => <option value={person.id} key={person.id}>{person.name}</option>)}
        </select>
        {options.length > 1 && <>
          <label htmlFor="morning-shift">Hvilken vakt?</label>
          <select id="morning-shift" value={shiftChoice} disabled={!canAct} onChange={event => setShiftChoice(event.target.value)}>
            <option value="" disabled>Velg vakt</option>
            {options.map(shift => <option key={shift.id} value={shift.id}>{shiftTime(shift)} · {shift.required_skill}</option>)}
          </select>
        </>}
        {target && <p>{shiftTime(target)} · {target.required_skill}</p>}
        <button className="morning-primary" type="submit" disabled={!target || !canAct}>Finn erstatter</button>
      </form>}
      {data && view === 'replacement' && activeCase && <section className="panel">
        <p>{activeCase.employee} har simulert fravær · {shiftTime(activeCase.shift)} · {activeCase.shift.required_skill}</p>
        {candidate ? <>
          <h2 id="morning-result" tabIndex={-1}>{name(candidate.candidate_id)}</h2><p>{candidate.explanation.short_answer}</p>
          {activeCase.response === 'idle' && <button className="morning-primary" disabled={!canAct}
            onClick={() => {
              setActiveCase({ ...activeCase, response: 'waiting' })
              requestAnimationFrame(() => document.getElementById('morning-answer-yes')?.focus())
            }}>Ring nå</button>}
          {activeCase.response === 'waiting' && <><p role="status">Anrop simulert.</p><div className="actions">
            <button id="morning-answer-yes" disabled={!canAct} onClick={() => reply(true)}>Takker ja</button>
            <button className="secondary" disabled={!canAct} onClick={() => reply(false)}>Takker nei</button>
          </div></>}
          {activeCase.response === 'accepted' && <><p id="morning-response" tabIndex={-1}>{name(candidate.candidate_id)} har takket ja i demoen.</p>
            <button className="secondary" onClick={() => go('today')}>Til dagens bemanning</button></>}
        </> : activeCase.result ? <>
          <p id="morning-result" tabIndex={-1}>{activeCase.result.search_status !== 'fullfort' ? activeCase.result.message : activeCase.declined.length
            ? 'Ingen flere direkte forslag i denne vurderingen.' : 'Ingen direkte erstatter oppfyller reglene.'}</p>
          <p>For å vurdere omfordeling, velg «Fjordgløtt · dagens plan» under Datagrunnlag på PC.</p>
          <button className="secondary" onClick={() => go('today')}>Til dagens bemanning</button>
        </> : failure && !failure.expired && <button className="secondary" disabled={!canAct}
          onClick={() => void findReplacement(activeCase, ++requestId.current)}>Prøv søket på nytt</button>}
      </section>}
    </main>
  </div>
}
