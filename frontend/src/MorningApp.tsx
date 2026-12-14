import { useCallback, useEffect, useRef, useState } from 'react'
import * as api from './api'
import AppBrand from './AppBrand'
import { fullDay, lastCoveredDay, localDay, midnight, shiftTime } from './calendarDates'
import { errorMessage } from './format'
import { MorningHelp } from './components/MorningHelp'
import { ShiftType } from './components/ShiftType'

const morningDataset = 'fjordglott-morgen'
const noDirectReplacement = 'Ingen bekreftet direkte erstatter'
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

export function MorningApp({ today, preview, intro, onExit }: { today: string; preview: boolean; intro: boolean; onExit: () => void }) {
  const [reload, setReload] = useState(0)
  const [snapshot, setSnapshot] = useState<{ day: string; data: api.Dataset } | null>(null)
  const [employee, setEmployee] = useState('')
  const [shiftChoice, setShiftChoice] = useState('')
  const [absences, setAbsences] = useState<api.Absence[]>([])
  const [activeCase, setActiveCase] = useState<MorningCase | null>(null)
  const [busy, setBusy] = useState('Laster bemanning …')
  const [failure, setFailure] = useState<{ message: string; expired: boolean } | null>(null)
  const loaded = useRef('')
  const requestId = useRef(0)
  const menu = useRef<HTMLElement>(null)
  const fallbackMenu = useRef<HTMLDetailsElement>(null)
  const canUsePopover = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype
  const title = useRef<HTMLHeadingElement>(null)
  const caseTitle = useRef<HTMLHeadingElement>(null)
  const lastFocusedCase = useRef<api.EvaluationInput>(null)
  const errorBox = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const key = `${today}:${reload}`
    if (loaded.current === key) return
    const id = ++requestId.current
    const controller = new AbortController()
    setBusy('Laster bemanning …'); setFailure(null)
    api.fetchDataset(morningDataset, controller.signal).then(result => {
      if (controller.signal.aborted || id !== requestId.current) return
      loaded.current = key
      setSnapshot({ day: today, data: result }); setAbsences([]); setActiveCase(null); setEmployee(''); setShiftChoice('')
    }).catch(error => {
      if (!controller.signal.aborted && id === requestId.current) setFailure({ message: errorMessage(error), expired: true })
    }).finally(() => { if (!controller.signal.aborted && id === requestId.current) setBusy('') })
    return () => controller.abort()
  }, [today, reload])

  const data = snapshot?.day === today ? snapshot.data : null
  const currentCase = data ? activeCase?.input : undefined
  const inlineError = data && employee ? failure : null

  useEffect(() => {
    if (currentCase && lastFocusedCase.current !== currentCase) {
      lastFocusedCase.current = currentCase
      caseTitle.current?.focus()
    }
  }, [currentCase])

  useEffect(() => { if (inlineError) errorBox.current?.focus() }, [inlineError])

  const day = data ? localDay(data.assessment_time) : today
  // Har Fjordgløtt ingen vakter i dag (søndag), vurderer backend samme demodag som fullversjonen.
  const demoDay = day !== today
  const rosterTitle = demoDay ? 'Bemanning på demodagen' : 'Dagens bemanning'
  const coverage = new Map(data?.coverage.map(row => [row.shift_id, row]))
  const shifts = data?.shifts.filter(shift => coverage.has(shift.id) && localDay(shift.start) <= day && lastCoveredDay(shift.end) >= day)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start)) ?? []
  const shiftsFor = (person: string) => shifts.filter(shift => coverage.get(shift.id)?.assigned.includes(person))
  const people = data?.employees.filter(person => shiftsFor(person.id).length)
    .sort((a, b) => a.name.localeCompare(b.name, 'nb-NO')) ?? []
  const eligibleShifts = (person: string) => shiftsFor(person).filter(shift =>
    localDay(shift.start) === day && !!data && +new Date(shift.start) > +new Date(data.assessment_time))
  const options = eligibleShifts(employee)
  const target = options.find(shift => shift.id === shiftChoice) ?? (options.length === 1 ? options[0] : undefined)
  const name = (id: string) => data?.employees.find(person => person.id === id)?.name ?? id
  const candidate = replacementFor(activeCase)
  const uncovered = activeCase?.result?.coverage.find(row => row.shift_id === activeCase.shift.id)?.uncovered
  const onCallCandidate = candidate && data?.employees.some(person => person.id === candidate.candidate_id && person.kind === 'external')
  const needsResponse = activeCase && activeCase.response !== 'accepted' && (!activeCase.result || !!candidate)
  const canAct = !busy && !failure?.expired
  const resultAnnouncement = data && activeCase?.response === 'idle' && activeCase.result
    ? candidate ? `Direkte forslag: ${name(candidate.candidate_id)}.` : 'Søket er ferdig. Se resultatet i fraværssaken.'
    : ''
  const errorNotice = failure && <div ref={errorBox} className="error" data-feedback="error" tabIndex={-1} role="alert"><p>{failure.message}</p>
    {failure.expired && <button type="button" className="secondary" disabled={!!busy} onClick={() => setReload(value => value + 1)}>Last inn dagens plan</button>}
  </div>
  function closeMenu() {
    menu.current?.hidePopover()
    if (fallbackMenu.current) fallbackMenu.current.open = false
  }

  const focusSection = (id: string) => {
    closeMenu()
    requestAnimationFrame(() => document.getElementById(id)?.focus())
  }

  function selectPerson(id: string) {
    setEmployee(current => current === id ? '' : id)
    setShiftChoice(''); setFailure(null)
  }

  const reportFailure = useCallback((error: unknown) => {
    setFailure({ message: errorMessage(error), expired: error instanceof api.ApiError && error.status === 409 })
  }, [])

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
      setSnapshot({ day: today, data: {
        ...data, coverage: marked.coverage, direct_replacement_gaps: marked.direct_replacement_gaps,
      } }); setAbsences(marked.absences); setActiveCase(item)
      setEmployee(''); setShiftChoice('')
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

  const menuItems = <>
    <button type="button" className="secondary" onClick={() => focusSection(data ? 'morning-roster' : 'morning-title')}>{data ? rosterTitle : 'Bemanning'}</button>
    {data && activeCase && <button type="button" className="secondary" onClick={() => focusSection('morning-case-title')}>Fravær og svar</button>}
    <button type="button" className="secondary" onClick={() => { closeMenu(); onExit() }}>
      {preview ? 'Tilbake til fullversjon' : 'Åpne fullversjon'}
    </button>
  </>

  return <div className={preview ? 'app-shell app-shell--mobile morning-app' : 'app-shell morning-app'}>
    <a className="skip" href="#morning-main">Hopp til innhold</a>
    <header className="app-header">
      <div className="morning-masthead">
        <AppBrand intro={intro} />
        {canUsePopover ? <>
          <button type="button" className="mobile-menu-trigger" popoverTarget="morning-menu">
            <span className="mobile-menu-icon" aria-hidden="true" />Meny
          </button>
          <nav ref={menu} id="morning-menu" popover="auto" className="mobile-menu-panel" aria-label="Morgenmeny">{menuItems}</nav>
        </> : <details className="mobile-menu-fallback" ref={fallbackMenu}>
          <summary className="mobile-menu-trigger"><span className="mobile-menu-icon" aria-hidden="true" />Meny</summary>
          <nav className="mobile-menu-panel" aria-label="Morgenmeny">{menuItems}</nav>
        </details>}
      </div>
      <div className="morning-context">
        <div>
          <strong>Fjordgløtt</strong>
          <span><time dateTime={day}>{fullDay.format(midnight(day))}</time> · kl. 06.30</span>
        </div>
        <p className="header-demo">Demo · syntetiske data</p>
      </div>
    </header>
    <main id="morning-main">
      <h1 id="morning-title" ref={title} tabIndex={-1}>{demoDay ? 'På jobb på demodagen' : 'På jobb i dag'}</h1>
      {demoDay && <p className="notice" id="morning-demo-day">Fjordgløtt har ingen vakter i dag. Demoen viser samme dag som fullversjonen.</p>}
      <p className={busy ? 'announcements' : 'visually-hidden'} role="status">{busy || resultAnnouncement}</p>
      {(!data || !employee) && errorNotice}
      {data && activeCase && <section className="panel morning-case" aria-labelledby="morning-case-title">
        <h2 id="morning-case-title" ref={caseTitle} tabIndex={-1}>Fravær for {activeCase.employee}</h2>
        <p className="meta">{shiftTime(activeCase.shift)} · <ShiftType skill={activeCase.shift.required_skill} /></p>
        {candidate ? <>
          <div className="morning-candidate">
            <p className="morning-candidate-label">Direkte forslag</p>
            <h3 id="morning-result" tabIndex={-1}>{name(candidate.candidate_id)}</h3>
            {onCallCandidate && <span className="badge role-badge">Ringevikar</span>}
            <p>{candidate.explanation.short_answer.replace(candidate.candidate_id, name(candidate.candidate_id))}</p>
          </div>
          {activeCase.response === 'idle' && <button className="morning-primary" disabled={!canAct}
            onClick={() => {
              setActiveCase({ ...activeCase, response: 'waiting' })
              requestAnimationFrame(() => document.getElementById('morning-answer-yes')?.focus())
            }}>Ring nå</button>}
          {activeCase.response === 'waiting' && <><p role="status">Anrop simulert.</p><div className="actions">
            <button id="morning-answer-yes" disabled={!canAct} onClick={() => reply(true)}>Takker ja</button>
            <button className="secondary" disabled={!canAct} onClick={() => reply(false)}>Takker nei</button>
          </div></>}
          {activeCase.response === 'accepted' && <p id="morning-response" className="outcome-feedback" data-feedback="success" tabIndex={-1}>{name(candidate.candidate_id)} har takket ja i demoen.</p>}
        </> : activeCase.result ? <>
          <p id="morning-result" className="outcome-feedback" data-feedback="warning" tabIndex={-1}>{activeCase.result.search_status !== 'fullfort' ? activeCase.result.message : activeCase.declined.length
            ? 'Ingen flere direkte forslag i denne vurderingen.' : 'Ingen direkte erstatter oppfyller reglene.'}</p>
          {uncovered !== 0 && <p>{uncovered !== undefined && uncovered > 1
            ? 'Avklar bemanningen manuelt.'
            : 'For å vurdere omfordeling, åpne fullversjonen fra menyen og velg «Fjordgløtt · dagens plan» under Datagrunnlag.'}</p>}
        </> : failure && !failure.expired && <button className="secondary" disabled={!canAct}
          onClick={() => void findReplacement(activeCase, ++requestId.current)}>Prøv søket på nytt</button>}
        {activeCase.result && !failure?.expired && <MorningHelp
          key={[activeCase.input.version, activeCase.input.absences.length, candidate?.id ?? activeCase.shift.id].join(':')}
          input={activeCase.input} result={activeCase.result} candidate={candidate} name={name} onExpired={reportFailure}
          response={activeCase.response} hasDeclines={activeCase.declined.length > 0} />}
      </section>}
      {data && <section id="morning-roster" className="panel" tabIndex={-1} aria-labelledby="morning-roster-title">
        <div className="morning-roster-header">
          <h2 id="morning-roster-title">{rosterTitle}</h2>
          {people.length > 0 && <span className="badge">{people.length} på jobb</span>}
        </div>
        {shifts.length === 0 ? <p>Ingen planlagte vakter.</p> : people.length === 0 ? <p>Ingen ansatte står på jobb.</p> : <>
          {!activeCase && <p className="morning-roster-hint">Trykk på navnet til den som er borte.</p>}
          <ul className="morning-people">{people.map(person => {
            const slotsId = `morning-slots-${person.id}`
            const expanded = person.id === employee
            const personShifts = shiftsFor(person.id)
            const eligible = eligibleShifts(person.id)
            const gaps = new Set(data.direct_replacement_gaps?.filter(gap => gap.employee_id === person.id).map(gap => gap.shift_id))
            const allUnavailable = eligible.length > 0 && eligible.every(shift => gaps.has(shift.id))
            const slots = <span id={slotsId} className="morning-slots">{personShifts.map(shift =>
              <span key={shift.id} className={gaps.has(shift.id) ? 'morning-slot--no-replacement' : undefined}>
                <span className="morning-slot-time">{shiftTime(shift)}</span> · <ShiftType skill={shift.required_skill} />
                {gaps.has(shift.id) && <span className="morning-slot-status">{noDirectReplacement}</span>}
              </span>)}</span>
            return <li key={person.id}>
              {eligible.length > 0 ? <button type="button"
                className={allUnavailable ? 'morning-person morning-person--no-replacement' : 'morning-person'} aria-label={person.name}
                aria-describedby={slotsId} aria-expanded={expanded} aria-controls={expanded ? 'morning-absence' : undefined}
                disabled={!canAct || !!needsResponse} onClick={() => selectPerson(person.id)}>
                <strong>{person.name}</strong>{slots}
              </button> : <div className="morning-person-static"><strong>{person.name}</strong>{slots}</div>}
              {expanded && <form id="morning-absence" className="morning-absence" aria-label={`Meld fravær for ${person.name}`}
                onSubmit={event => { event.preventDefault(); void registerAbsence() }}>
                {errorNotice}
                {options.length > 1 && <fieldset><legend>Hvilken vakt gjelder fraværet?</legend>
                  {options.map(shift => <label className="radio-row" key={shift.id}>
                    <input type="radio" name="morning-shift" value={shift.id} checked={shiftChoice === shift.id}
                      disabled={!canAct} onChange={() => setShiftChoice(shift.id)} />
                    <span>{shiftTime(shift)} · <ShiftType skill={shift.required_skill} />
                      {gaps.has(shift.id) && <span className="morning-slot-status">{noDirectReplacement}</span>}
                    </span>
                  </label>)}
                </fieldset>}
                {target && options.length === 1 && personShifts.length > 1 &&
                  <p className="meta">Fravær fra {shiftTime(target)} · <ShiftType skill={target.required_skill} /></p>}
                <button className="morning-primary" type="submit" disabled={!target || !canAct}>Meld fravær og finn erstatter</button>
              </form>}
            </li>
          })}</ul>
        </>}
        {absences.length > 0 && <p className="meta">Simulert fravær · {absences.map(absence => name(absence.employee_id)).join(', ')}</p>}
      </section>}
    </main>
  </div>
}
