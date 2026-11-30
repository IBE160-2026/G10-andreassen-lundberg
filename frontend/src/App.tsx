import { useEffect, useRef, useState } from 'react'
import * as api from './api'
import { date, errorMessage, nextShift, period } from './format'
import { basisKey, preserveAbsences, selectionKey, type Selection } from './session'
import { AbsenceView, type AbsencePreview } from './views/AbsenceView'
import { AlternativesView } from './views/AlternativesView'
import { ChoiceView, type OfferResponse } from './views/ChoiceView'
import { DataView } from './views/DataView'
import { DetailView } from './views/DetailView'
import { WeekView } from './views/WeekView'

type View = 'week' | 'absence' | 'alternatives' | 'detail' | 'choice' | 'data'
type FailedAction = 'startup' | 'simulate' | 'search' | 'previewDataset' | 'loadDataset' | 'explainDifference' | null
const pageTitles: Record<View, string> = {
  week: 'Ukesoversikt', absence: 'Registrer fravær', alternatives: 'Sammenlign alternativer',
  detail: 'Undersøk alternativ', choice: 'Valg og tilbud', data: 'Datagrunnlag',
}

export default function App() {
  const [data, setData] = useState<api.Dataset | null>(null)
  const [datasets, setDatasets] = useState<api.DatasetInfo[]>([])
  const [view, setView] = useState<View>('week')
  const [busy, setBusy] = useState('Laster demodata …')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [retry, setRetry] = useState(0)
  const [failedAction, setFailedAction] = useState<FailedAction>(null)
  const [loadId, setLoadId] = useState(0)
  const [absences, setAbsences] = useState<api.Absence[]>([])
  const [employee, setEmployee] = useState('')
  const [startShift, setStartShift] = useState('')
  const [days, setDays] = useState('1')
  const [targetDraft, setTargetDraft] = useState('')
  const [activeTarget, setActiveTarget] = useState('')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [previewAttempt, setPreviewAttempt] = useState(0)
  const [previewState, setPreviewState] = useState<{ key: string; value: AbsencePreview | null; error: string } | null>(null)
  const [limit, setLimit] = useState<0 | 1>(1)
  const [criteria, setCriteria] = useState<api.Criterion[]>(['P1'])
  const [result, setResult] = useState<api.Evaluation | null>(null)
  const [resultData, setResultData] = useState<api.Dataset | null>(null)
  const [resultBasis, setResultBasis] = useState('')
  const [detailId, setDetailId] = useState('')
  const [records, setRecords] = useState<Record<string, Selection>>({})
  const [selectedKey, setSelectedKey] = useState('')
  const [nextDataset, setNextDataset] = useState('')
  const [comparison, setComparison] = useState<api.DatasetComparison | null>(null)
  const [othersOpen, setOthersOpen] = useState(false)
  const [extraExplanation, setExtraExplanation] = useState<api.ExplanationResponse | null>(null)
  const requestId = useRef(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const listPosition = useRef(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const id = ++requestId.current
    api.fetchDatasets(controller.signal).then(async list => {
      const initial = list.find(d => d.id === 'hovedscenario') || list[0]
      if (!initial) throw new Error('Ingen demodatasett er tilgjengelige.')
      const loaded = await api.fetchDataset(initial.id, controller.signal)
      if (!active || id !== requestId.current) return
      setDatasets(list); setData(loaded)
      const person = loaded.employees[0]?.id || ''
      setEmployee(person); setStartShift(nextShift(loaded, person))
      setNextDataset(list.find(d => d.id !== initial.id)?.id || '')
    }).catch(e => { if (active && id === requestId.current) { setFailedAction('startup'); setError(`Får ikke kontakt med backend: ${errorMessage(e)}`) } })
      .finally(() => { if (active && id === requestId.current) setBusy('') })
    return () => { active = false; controller.abort() }
  }, [retry])

  const basis: api.Basis | null = data ? { dataset_id: data.dataset.id, version: data.dataset.version, absences } : null
  const currentBasis = basis ? basisKey(basis, activeTarget) : ''
  const loadedBasis = `${loadId}:${currentBasis}`
  const previewKey = JSON.stringify([basis, employee, startShift, days])
  const preview = previewState?.key === previewKey ? previewState.value : null
  const previewError = previewState?.key === previewKey ? previewState.error : ''
  const fresh = !!result && resultBasis === loadedBasis && result.search_limit === limit && result.criteria.join(',') === criteria.join(',')
  const detail = result?.alternatives.find(a => a.id === detailId)
  const selected = selectedKey && records[selectedKey] && fresh &&
    basisKey(records[selectedKey].basis, records[selectedKey].target) === currentBasis &&
    result?.alternatives.some(a => a.id === records[selectedKey].alternative.id && a.selectable) ? records[selectedKey] : null

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    if (!data || !employee || !startShift || !Number.isInteger(Number(days)) || Number(days) < 1) return
    api.previewAbsence({ dataset_id: data.dataset.id, version: data.dataset.version, absences }, employee, startShift, Number(days), controller.signal)
      .then(value => { if (active) setPreviewState({ key: previewKey, value, error: '' }) })
      .catch(e => { if (active) setPreviewState({ key: previewKey, value: null, error: errorMessage(e) }) })
    return () => { active = false; controller.abort() }
  }, [data, employee, startShift, days, absences, previewKey, previewAttempt])

  // Flytt fokus til overskriften ved visningsbytte, men ikke ved første
  // innlasting: da skal Tab først nå hopplenken og sideinngangene.
  const shownView = useRef<View>(view)
  useEffect(() => { if (shownView.current !== view) { shownView.current = view; heading.current?.focus() } }, [view])

  function go(next: View, completed = false) { if (busy && !completed) return; setView(next); setExtraExplanation(null) }
  function retryFailed() {
    if (busy) return
    if (failedAction === 'startup') { setBusy('Laster demodata …'); setError(''); setFailedAction(null); setRetry(r => r + 1) }
    else if (failedAction === 'simulate' && !preview) retryPreview()
    else if (failedAction === 'simulate') void simulate()
    else if (failedAction === 'search') void search()
    else if (failedAction === 'previewDataset') void previewDataset()
    else if (failedAction === 'loadDataset') void loadDataset()
    else if (failedAction === 'explainDifference') void explainDifference()
  }
  function retryPreview() {
    setPreviewState(null); setError(''); setFormErrors({}); setFailedAction(null); setPreviewAttempt(n => n + 1)
  }
  function chooseEmployee(value: string) {
    setEmployee(value); setStartShift(data ? nextShift(data, value) : ''); setTargetDraft(''); setFormErrors({})
  }
  function beginShift(shift: api.Shift) {
    const person = data?.assignments.find(a => a.shift_id === shift.id && !a.absent)?.employee_id || ''
    setEmployee(person); setStartShift(shift.id); setTargetDraft(shift.id); setDays('1'); go('absence')
  }
  async function simulate() {
    if (!basis || !data || busy) return
    const target = targetDraft || preview?.affected.find(a => a.eligible)?.shift.id || ''
    const errors: Record<string, string> = {}
    if (!employee) errors.employee = 'Velg en ansatt.'
    if (!startShift) errors.startShift = 'Velg en startvakt.'
    if (!Number.isInteger(Number(days)) || Number(days) < 1) errors.days = 'Kalenderdager må være et heltall på minst 1.'
    if (!target || !preview?.affected.some(s => s.shift.id === target && s.eligible)) errors.target = 'Velg ett framtidig målskift i uke 5.'
    setFormErrors(errors)
    if (Object.keys(errors).length) {
      setFailedAction('simulate'); setError('Kontroller feltene i fraværsskjemaet.')
      setTimeout(() => document.getElementById('form-errors')?.focus(), 0)
      return
    }
    const id = ++requestId.current
    setBusy('Simulerer fravær …'); setError('')
    try {
      const value = await api.simulateAbsence(basis, { employee_id: employee, shift_id: target })
      const updated = await api.refreshState({ ...basis, absences: value.absences })
      if (id !== requestId.current) return
      const changed = basisKey(basis, activeTarget) !== basisKey({ ...basis, absences: value.absences }, target)
      setAbsences(value.absences); setData(updated); setActiveTarget(target); setTargetDraft(target)
      if (changed) { setSelectedKey(''); setDetailId('') }
      setMessage(value.message); setFailedAction(null); go('alternatives', true)
    } catch (e) { if (id === requestId.current) { setFailedAction('simulate'); setError(errorMessage(e)) } }
    finally { if (id === requestId.current) setBusy('') }
  }
  async function search(nextCriteria = criteria) {
    if (!basis || !activeTarget || busy) return
    const id = ++requestId.current
    setBusy(`Søker med grense ${limit} …`); setError('')
    try {
      const value = await api.evaluate({ ...basis, target_shift_id: activeTarget, search_limit: limit, criteria: nextCriteria })
      if (id !== requestId.current) return
      setResult(value); setResultData(data); setResultBasis(loadedBasis); setDetailId(''); setExtraExplanation(null)
      const previousSelection = records[selectedKey]
      const retained = !previousSelection || value.alternatives.some(a => a.id === previousSelection.alternative.id && a.selectable)
      if (!retained) setSelectedKey('')
      setMessage(value.message + (retained ? '' : ' Tidligere valg er utenfor den nye vurderingen og er bevart som historikk.')); setFailedAction(null); go('alternatives', true)
      queueMicrotask(() => document.getElementById('result-title')?.focus())
    } catch (e) { if (id === requestId.current) { setFailedAction('search'); setError(`Søket feilet. ${errorMessage(e)}`) } }
    finally { if (id === requestId.current) setBusy('') }
  }
  function changeCriteria(next: api.Criterion[]) {
    if (!next.length) { setMessage('Minst ett P-kriterium må være aktivt.'); return }
    setCriteria(next)
    if (fresh) void search(next)
  }
  function inspect(alternative: api.Alternative) {
    listPosition.current = window.scrollY; setDetailId(alternative.id); go('detail')
  }
  function backToList() {
    if (busy) return
    go('alternatives')
    setTimeout(() => { document.getElementById(`inspect-${detailId}`)?.focus({ preventScroll: true }); window.scrollTo(0, listPosition.current) }, 0)
  }
  function selectAlternative() {
    if (!basis || !detail?.selectable || !fresh) return
    const key = selectionKey(basis, activeTarget, detail, loadId)
    setRecords(previous => ({ ...previous, [key]: previous[key] || { key, basis, target: activeTarget, alternative: detail, sent: false, responses: {} } }))
    setSelectedKey(key); setMessage('Valgt i økten. Vaktlisten er uendret.'); go('choice')
  }
  function updateOffer(response?: OfferResponse) {
    if (!selected || busy || !fresh) return
    setRecords(previous => {
      const item = previous[selected.key]
      if (response && !item.sent) return previous
      return { ...previous, [selected.key]: { ...item, sent: true, responses: response ?
        { ...item.responses, [response.employee]: response.value } : item.sent ? item.responses :
          Object.fromEntries(item.alternative.affected_employee_ids.map(p => [p, 'venter'])) } }
    })
    setMessage(response ? `Svar simulert for ${response.employee}: ${response.value}.` : 'Tilbud sendt i simuleringen. Venter på svar.')
  }
  async function previewDataset() {
    if (!data || !nextDataset || nextDataset === data.dataset.id || busy) return
    const id = ++requestId.current; setBusy('Sammenligner datagrunnlag …'); setError('')
    try { const value = await api.compareDatasets(data.dataset.id, nextDataset); if (id === requestId.current) { setComparison(value); setFailedAction(null) } }
    catch (e) { if (id === requestId.current) { setFailedAction('previewDataset'); setError(errorMessage(e)) } }
    finally { if (id === requestId.current) setBusy('') }
  }
  async function loadDataset() {
    if (!basis || !data || !comparison || comparison.next.id !== nextDataset || busy) return
    const id = ++requestId.current; setBusy('Laster og kontrollerer nye data …'); setError('')
    try {
      const loaded = await api.fetchDataset(nextDataset)
      const kept = comparison.same_family ? preserveAbsences(absences, loaded) : []
      const refreshed = await api.refreshState({ dataset_id: loaded.dataset.id, version: loaded.dataset.version, absences: kept })
      if (id !== requestId.current) return
      const removed = absences.filter(a => !kept.includes(a))
      const keptTarget = refreshed.shifts.some(s => s.id === activeTarget) ? activeTarget : ''
      setData(refreshed); setLoadId(value => value + 1); setAbsences(kept); setSelectedKey(''); setDetailId(''); setComparison(null)
      setNextDataset(datasets.find(d => d.id !== refreshed.dataset.id)?.id || '')
      setActiveTarget(comparison.same_family ? keptTarget : ''); setTargetDraft('')
      const person = refreshed.employees[0]?.id || ''
      setEmployee(person); setStartShift(nextShift(refreshed, person)); setDays('1')
      setMessage(`Nytt grunnlag er kontrollert. Tidligere valg og svar er historiske. ${comparison.same_family ?
        `${kept.length} tidligere fravær beholdt.` : 'Nytt scenario startet.'} ${removed.length ?
        `Fravær som ikke overføres: ${removed.map(a => `${a.employee_id}/${a.shift_id}`).join(', ')}.` : ''} Kjør ny vurdering.`)
      setFailedAction(null); go('week', true)
    } catch (e) { if (id === requestId.current) { setFailedAction('loadDataset'); setError(`Innlasting feilet. Siste gyldige dataversjon er beholdt. ${errorMessage(e)}`) } }
    finally { if (id === requestId.current) setBusy('') }
  }
  async function explainDifference() {
    if (!basis || !detail || !result || !fresh || busy) return
    const id = ++requestId.current; setBusy('Henter forklaring …'); setError('')
    try { const value = await api.explain({ ...basis, target_shift_id: activeTarget, search_limit: limit, criteria }, detail.id)
      if (id === requestId.current) { setExtraExplanation(value); setMessage(value.message); setFailedAction(null) }
    } catch (e) { if (id === requestId.current) { setFailedAction('explainDifference'); setError(`KI-forklaring er ikke tilgjengelig. Standardforklaringen vises fortsatt. ${errorMessage(e)}`) } }
    finally { if (id === requestId.current) setBusy('') }
  }

  const target = data?.shifts.find(s => s.id === activeTarget)
  const historical = Object.values(records).filter(record => record.key !== selected?.key)
  const isBusy = !!busy
  return <>
    <a className="skip" href="#main">Hopp til innhold</a>
    <header className="app-header"><div><strong className="wordmark">VaktMatch</strong><span>Beslutningsstøtte ved frafall</span></div>
      {data && <p className="meta">Uke 5 · {data.dataset.title}<br />{data.dataset.id} / v{data.dataset.version} · vurdering {date(data.assessment_time)}</p>}
      <nav aria-label="Sideinnganger"><button className="secondary" disabled={isBusy} onClick={() => go('week')}>Ukesoversikt</button><button className="secondary" disabled={isBusy} onClick={() => go('data')}>Datagrunnlag</button></nav>
    </header>
    <p className="demo-banner">Syntetiske data. Ingen endringer i vaktlisten.</p>
    <nav className="steps" aria-label="Arbeidsflyt">{([['absence', '1 Fravær'], ['alternatives', '2 Alternativer'], ['choice', '3 Valg']] as const).map(([name, label]) =>
      <button key={name} className="step" disabled={isBusy} aria-current={view === name || (name === 'alternatives' && view === 'detail') ? 'step' : undefined} onClick={() => go(name)}>{label}</button>)}</nav>
    <main id="main"><h1 ref={heading} tabIndex={-1}>{pageTitles[view]}</h1>
      <div className="announcements" aria-live="polite" role="status">{busy || message}</div>
      {error && <div className="error" role="alert"><strong>Handlingen kunne ikke fullføres</strong><p>{error}</p>
        <button className="secondary" disabled={isBusy} onClick={retryFailed}>Prøv igjen</button></div>}
      {!data && !error && <p>Laster demodata …</p>}
      {data && <div className="workspace"><aside className="context panel"><h2>Gjeldende grunnlag</h2>
        <p>{data.dataset.title} · v{data.dataset.version}</p><p>{date(data.week_start)} – {date(data.week_end)}</p>
        <p>Registrerte fravær: {absences.length ? absences.map(a => `${a.employee_id} på ${a.shift_id}`).join('; ') : 'Ingen simulerte fravær'}</p>
        {data.coverage.some(c => c.uncovered && c.shift_id !== activeTarget) && <p>Andre udekkede vakter: {data.coverage.filter(c => c.uncovered && c.shift_id !== activeTarget).map(c => `${c.shift_id}: ${c.uncovered} plass(er)`).join('; ')}. Dette søket løser bare målskiftet.</p>}
        {target && <><h3>Målskift {target.id}</h3><p>{period(target)}</p><p>Behov: {target.required_count} × {target.required_skill}</p>
          <p><strong>Faktisk udekket: {data.coverage.find(c => c.shift_id === target.id)?.uncovered ?? 'Ukjent'} plass(er)</strong></p></>}
        <p className="meta">Valg og aksept gjennomfører ingen tildeling. Historikk, påbegynte vakter og låste tildelinger flyttes aldri.</p>
      </aside><div className="work">
        {view === 'week' && <WeekView data={data} absences={absences} activeTarget={activeTarget} busy={isBusy}
          onRegisterAbsence={() => go('absence')} onBeginShift={beginShift} onReassess={() => go('alternatives')} />}
        {view === 'absence' && <AbsenceView data={data} busy={isBusy} formErrors={formErrors} employee={employee}
          startShift={startShift} days={days} targetDraft={targetDraft} preview={preview} previewError={previewError}
          onEmployee={chooseEmployee}
          onStartShift={value => { setStartShift(value); setTargetDraft('') }}
          onDays={value => { setDays(value); setTargetDraft('') }}
          onTarget={setTargetDraft} onSubmit={() => void simulate()} onRetryPreview={retryPreview} />}
        {view === 'alternatives' && <AlternativesView activeTarget={activeTarget} busy={isBusy} limit={limit}
          criteria={criteria} result={result} fresh={fresh} selectedId={fresh ? selected?.alternative.id : undefined}
          othersOpen={othersOpen} onLimit={setLimit} onCriteria={changeCriteria} onSearch={() => void search()}
          onGoAbsence={() => go('absence')} onOthersToggle={setOthersOpen} onInspect={inspect} />}
        {view === 'detail' && <DetailView data={data} detail={detail} result={result} resultData={resultData}
          fresh={fresh} busy={isBusy} extraExplanation={extraExplanation} onBack={backToList}
          onExplain={() => void explainDifference()} onSelect={selectAlternative} />}
        {view === 'choice' && <ChoiceView selected={selected} historical={historical} fresh={fresh} busy={isBusy}
          onOffer={updateOffer} onAlternatives={() => go('alternatives')} />}
        {view === 'data' && <DataView data={data} datasets={datasets} nextDataset={nextDataset} comparison={comparison}
          busy={isBusy} onNextDataset={value => { setNextDataset(value); setComparison(null) }}
          onPreview={() => void previewDataset()} onLoad={() => void loadDataset()} />}
      </div></div>}
    </main>
  </>
}
