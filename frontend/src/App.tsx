import { Activity, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import * as api from './api'
import AppBrand from './AppBrand'
import { fullDay, localDay, localTime, midnight } from './calendarDates'
import { ShiftType } from './components/ShiftType'
import { date, errorMessage, labels, nextShift, period, personNamer } from './format'
import { MorningApp } from './MorningApp'
import { basisKey, preserveAbsences, selectionKey, type Selection } from './session'
import { AbsenceView, type AbsencePreview } from './views/AbsenceView'
import { AlternativesView } from './views/AlternativesView'
import { ChoiceView, type OfferResponse } from './views/ChoiceView'
import { DataView } from './views/DataView'
import { DetailView } from './views/DetailView'
import { WeekView } from './views/WeekView'

type View = 'week' | 'absence' | 'alternatives' | 'detail' | 'choice' | 'data'
type FailedAction = 'startup' | 'simulate' | 'search' | 'previewDataset' | 'loadDataset' | 'reloadDemoWeek' | 'generateWeek' | 'reloadRosterSource' | 'adoptDraft' | 'explainDifference' | null
const pageTitles: Record<View, string> = {
  week: 'Ukesoversikt', absence: 'Registrer fravær', alternatives: 'Sammenlign alternativer',
  detail: 'Undersøk alternativ', choice: 'Valg og tilbud', data: 'Datagrunnlag',
}

const mobileViewport = '(max-width: 767px)'
const isMobileViewport = () => window.matchMedia?.(mobileViewport).matches ?? false

function watchMobileViewport(onChange: () => void) {
  const query = window.matchMedia?.(mobileViewport)
  query?.addEventListener('change', onChange)
  return () => query?.removeEventListener('change', onChange)
}

export default function App() {
  const [morningOverride, setMorningOverride] = useState<boolean | null>(null)
  const [today, setToday] = useState(() => localDay(new Date().toISOString()))
  const narrowViewport = useSyncExternalStore(watchMobileViewport, isMobileViewport)
  const useMorning = morningOverride ?? narrowViewport
  const [introInMorning] = useState(useMorning)
  const previewTransition = useRef<ViewTransition>(null)

  useEffect(() => {
    const update = () => setToday(localDay(new Date().toISOString()))
    const timer = window.setInterval(update, 60_000)
    window.addEventListener('focus', update)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update) }
  }, [])

  function showMorningView(show: boolean) {
    function updateView() {
      setToday(localDay(new Date().toISOString()))
      setMorningOverride(show === narrowViewport ? null : show)
      requestAnimationFrame(() => document.querySelector<HTMLElement>(show ? '#morning-title' : '#main h1')?.focus())
    }

    if (!show || narrowViewport || previewTransition.current || !document.startViewTransition ||
        !window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
      previewTransition.current?.skipTransition()
      updateView()
      return
    }

    const transition = document.startViewTransition(() => flushSync(updateView))
    previewTransition.current = transition
    const clear = () => { previewTransition.current = null }
    void transition.finished.then(clear, clear)
  }

  return <>
    <Activity mode={useMorning ? 'hidden' : 'visible'}>
      <DesktopApp today={today} intro={!introInMorning} onShowMorning={() => showMorningView(true)}
        morningLabel={narrowViewport ? 'Tilbake til morgenvisning' : 'Vis mobilvisning'} />
    </Activity>
    <Activity mode={useMorning ? 'visible' : 'hidden'}>
      <MorningApp today={today} preview={!narrowViewport && useMorning} intro={introInMorning}
        onExit={() => showMorningView(false)} />
    </Activity>
  </>
}

function DesktopApp({ today, intro, morningLabel, onShowMorning }: {
  today: string; intro: boolean; morningLabel: string; onShowMorning: () => void
}) {
  const [data, setData] = useState<api.Dataset | null>(null)
  const [calendarUpdate, setCalendarUpdate] = useState<{ snapshot: api.Dataset; status: 'loading' | 'error' } | null>(null)
  const [weekDraft, setWeekDraft] = useState<api.Dataset | null>(null)
  const [datasets, setDatasets] = useState<api.DatasetInfo[]>([])
  const [view, setView] = useState<View>('week')
  const [busy, setBusy] = useState('Laster demodata …')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [newlyCovered, setNewlyCovered] = useState<string[]>([])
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
  const [quickResult, setQuickResult] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)
  const [resultData, setResultData] = useState<api.Dataset | null>(null)
  const [resultBasis, setResultBasis] = useState('')
  const [detailId, setDetailId] = useState('')
  const [records, setRecords] = useState<Record<string, Selection>>({})
  const [selectedKey, setSelectedKey] = useState('')
  const [nextDataset, setNextDataset] = useState('')
  const [comparison, setComparison] = useState<api.DatasetComparison | null>(null)
  const [othersOpen, setOthersOpen] = useState(false)
  const [extraExplanation, setExtraExplanation] = useState<api.ExplanationResponse | null>(null)
  const simulateQuick = useRef(false)
  const requestId = useRef(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const listPosition = useRef(0)
  const focusResult = useRef(false)
  const draftFocus = useRef<'week-draft-title' | 'generate-week' | 'action-error' | null>(null)
  const loadedRetry = useRef<number>(null)

  useEffect(() => {
    if (loadedRetry.current === retry) return
    let active = true
    const controller = new AbortController()
    const id = ++requestId.current
    api.fetchDatasets(controller.signal).then(async list => {
      const initial = list.find(d => d.id === 'fjordglott') || list.find(d => d.id === 'hovedscenario') || list[0]
      if (!initial) throw new Error('Ingen demodatasett er tilgjengelige.')
      const loaded = await api.fetchDataset(initial.id, controller.signal)
      if (!active || id !== requestId.current) return
      loadedRetry.current = retry
      setDatasets(list); setData(loaded)
      setError(''); setFailedAction(null)
      const person = loaded.employees[0]?.id || ''
      setEmployee(person); setStartShift(nextShift(loaded, person))
      setNextDataset(list.find(d => d.id !== initial.id)?.id || '')
    }).catch(e => { if (active && id === requestId.current) { setFailedAction('startup'); setError(`Får ikke kontakt med backend: ${errorMessage(e)}`) } })
      .finally(() => { if (active && id === requestId.current) setBusy('') })
    return () => { active = false; controller.abort() }
  }, [retry])

  useEffect(() => {
    if (!newlyCovered.length) return
    const timer = window.setTimeout(() => setNewlyCovered([]), 1500)
    return () => window.clearTimeout(timer)
  }, [newlyCovered])

  const datasetId = data?.dataset.id
  const datasetVersion = data?.dataset.version
  const basis: api.Basis | null = data ? { dataset_id: data.dataset.id, version: data.dataset.version, absences } : null
  const currentBasis = basis ? basisKey(basis, activeTarget) : ''
  const loadedBasis = `${loadId}:${currentBasis}`
  const previewKey = JSON.stringify([basis, employee, startShift, days])
  const preview = previewState?.key === previewKey ? previewState.value : null
  const chosenTarget = targetDraft || preview?.affected.find(a => a.eligible && a.shift.id === startShift)?.shift.id ||
    preview?.affected.find(a => a.eligible)?.shift.id || ''
  const previewError = previewState?.key === previewKey ? previewState.error : ''
  const outOfScope = result?.search_status === 'utenfor_omfang' && resultBasis === loadedBasis
  const fresh = !!result && resultBasis === loadedBasis && result.search_limit === limit && result.criteria.join(',') === criteria.join(',')
  const detail = result?.alternatives.find(a => a.id === detailId)
  const selected = selectedKey && records[selectedKey] && fresh &&
    basisKey(records[selectedKey].basis, records[selectedKey].target) === currentBasis &&
    result?.alternatives.some(a => a.id === records[selectedKey].alternative.id && a.selectable) ? records[selectedKey] : null

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    if (view !== 'absence' || !datasetId || datasetVersion === undefined || !employee || !startShift || !Number.isInteger(Number(days)) || Number(days) < 1) return
    api.previewAbsence({ dataset_id: datasetId, version: datasetVersion, absences }, employee, startShift, Number(days), controller.signal)
      .then(value => { if (active) setPreviewState({ key: previewKey, value, error: '' }) })
      .catch(e => { if (active) setPreviewState({ key: previewKey, value: null, error: errorMessage(e) }) })
    return () => { active = false; controller.abort() }
  }, [view, datasetId, datasetVersion, employee, startShift, days, absences, previewKey, previewAttempt])

  // Flytt fokus til overskriften ved visningsbytte, men ikke ved første
  // innlasting: da skal Tab først nå hopplenken og sideinngangene.
  const shownView = useRef<View>(view)
  useEffect(() => { if (shownView.current !== view) { shownView.current = view; heading.current?.focus() } }, [view])

  useEffect(() => {
    if (busy || !draftFocus.current) return
    document.getElementById(draftFocus.current)?.focus()
    draftFocus.current = null
  }, [busy, error, weekDraft])

  useEffect(() => {
    if (view !== 'alternatives' || busy || !fresh || !focusResult.current) return
    focusResult.current = false
    const callAction = quickResult ? document.getElementById('direct-contact-action') : null
    const emptyResult = quickResult ? document.getElementById('direct-result-empty') : null
    const destination = callAction ?? emptyResult ?? document.getElementById('result-title')
    destination?.focus()
    callAction?.scrollIntoView({ block: 'center', inline: 'nearest' })
  }, [view, busy, fresh, quickResult, result])

  function go(next: View, completed = false) {
    if (busy && !completed) return
    setView(next); setExtraExplanation(null); setShowExplanation(false)
  }
  function retryFailed() {
    if (busy) return
    if (failedAction === 'startup') { setBusy('Laster demodata …'); setError(''); setFailedAction(null); setRetry(r => r + 1) }
    else if (failedAction === 'simulate' && !preview) retryPreview()
    else if (failedAction === 'simulate') void simulate(simulateQuick.current)
    else if (failedAction === 'search') void search()
    else if (failedAction === 'previewDataset') void previewDataset()
    else if (failedAction === 'loadDataset') void loadDataset()
    else if (failedAction === 'reloadDemoWeek') void reloadDemoWeek()
    else if (failedAction === 'generateWeek') void generateWeek()
    else if (failedAction === 'reloadRosterSource') void generateWeek(true)
    else if (failedAction === 'adoptDraft') void adoptDraft()
    else if (failedAction === 'explainDifference') void explainDifference()
  }
  function retryPreview() {
    setPreviewState(null); setError(''); setFormErrors({}); setFailedAction(null); setPreviewAttempt(n => n + 1)
  }
  function chooseEmployee(value: string) {
    const assigned = (shiftId: string) => data?.assignments.some(a => a.shift_id === shiftId && a.employee_id === value && !a.absent)
    const keepStart = assigned(startShift)
    setEmployee(value); setStartShift(keepStart ? startShift : data ? nextShift(data, value) : '')
    if (!keepStart || !assigned(targetDraft)) setTargetDraft('')
    setFormErrors({})
  }
  function beginShift(shift: api.Shift) {
    const person = data?.coverage.find(row => row.shift_id === shift.id)?.assigned[0] || ''
    setEmployee(person); setStartShift(shift.id); setTargetDraft(shift.id); setDays('1'); setFormErrors({}); go('absence')
  }
  function compareShift(shift: api.Shift, openExplanation = false) {
    if (busy) return
    if (shift.id === activeTarget && openExplanation) {
      go('alternatives'); setShowExplanation(true); return
    }
    if (shift.id !== activeTarget) {
      setActiveTarget(shift.id); setSelectedKey(''); setDetailId(''); setQuickResult(false); setResult(null)
    }
    go('alternatives')
    void search(criteria, limit, shift.id)
  }
  async function updateCalendar(nextBasis: api.Basis, snapshot: api.Dataset) {
    setCalendarUpdate({ snapshot, status: 'loading' })
    try {
      const updated = await api.refreshState(nextBasis)
      setData(current => current === snapshot ? { ...current, current_controls: updated.current_controls } : current)
      setCalendarUpdate(current => current?.snapshot === snapshot ? null : current)
    } catch {
      setCalendarUpdate(current => current?.snapshot === snapshot ? { snapshot, status: 'error' } : current)
    }
  }
  async function simulate(quick: boolean) {
    if (!basis || !data || busy) return
    simulateQuick.current = quick
    const target = chosenTarget
    const errors: Record<string, string> = {}
    if (!employee) errors.employee = 'Velg en ansatt.'
    if (!startShift) errors.startShift = 'Velg en startvakt.'
    if (!Number.isInteger(Number(days)) || Number(days) < 1) errors.days = 'Kalenderdager må være et heltall på minst 1.'
    if (!target || !preview?.affected.some(s => s.shift.id === target && s.eligible)) errors.target = 'Velg ett framtidig målskift i demouka.'
    setFormErrors(errors)
    if (Object.keys(errors).length) {
      setFailedAction('simulate'); setError('Kontroller feltene i fraværsskjemaet.')
      setTimeout(() => document.getElementById('form-errors')?.focus(), 0)
      return
    }
    const id = ++requestId.current
    setBusy(quick ? 'Markerer fravær og finner erstatter …' : 'Simulerer fravær …'); setError('')
    try {
      const value = await api.simulateAbsence(basis, { employee_id: employee, shift_id: target })
      if (id !== requestId.current) return
      const nextBasis = { ...basis, absences: value.absences }
      const updated = quick ? { ...data, coverage: value.coverage, current_controls: [] } : await api.refreshState(nextBasis)
      if (id !== requestId.current) return
      const changed = basisKey(basis, activeTarget) !== basisKey(nextBasis, target)
      setAbsences(value.absences); setData(updated); setActiveTarget(target); setTargetDraft(target)
      if (changed) { setSelectedKey(''); setDetailId('') }
      setWeekDraft(null); setQuickResult(quick); setMessage(value.message); setFailedAction(null); go('alternatives', true)
      if (quick) {
        setLimit(0); setResult(null)
        const searching = runSearch(id, nextBasis, updated, target, 0, criteria)
        void updateCalendar(nextBasis, updated)
        await searching
      }
    } catch (e) { if (id === requestId.current) { setFailedAction('simulate'); setError(errorMessage(e)) } }
    finally { if (id === requestId.current) setBusy('') }
  }
  async function runSearch(id: number, searchBasis: api.Basis, snapshot: api.Dataset, target: string, searchLimit: 0 | 1, nextCriteria: api.Criterion[]) {
    try {
      const value = await api.evaluate({ ...searchBasis, target_shift_id: target, search_limit: searchLimit, criteria: nextCriteria })
      if (id !== requestId.current) return
      const currentKey = basisKey(searchBasis, target)
      setResult(value); setResultData(snapshot); setResultBasis(`${loadId}:${currentKey}`); setDetailId(''); setExtraExplanation(null)
      const previousSelection = records[selectedKey]
      const retained = !previousSelection || basisKey(previousSelection.basis, previousSelection.target) !== currentKey ||
        value.alternatives.some(a => a.id === previousSelection.alternative.id && a.selectable)
      if (!retained) setSelectedKey('')
      setMessage(value.message + (retained ? '' : ' Tidligere valg er utenfor den nye vurderingen og er bevart som historikk.')); setFailedAction(null); go('alternatives', true)
      focusResult.current = true
    } catch (e) { if (id === requestId.current) { setFailedAction('search'); setError(`Søket feilet. ${errorMessage(e)}`) } }
  }
  async function search(nextCriteria = criteria, searchLimit = limit, shiftId = activeTarget) {
    if (!basis || !data || !shiftId || busy) return
    const id = ++requestId.current
    setBusy(`Søker med grense ${searchLimit} …`); setError('')
    try { await runSearch(id, basis, data, shiftId, searchLimit, nextCriteria) }
    finally { if (id === requestId.current) setBusy('') }
  }
  function searchWithMove() {
    if (busy) return
    setLimit(1)
    void search(criteria, 1)
  }
  function changeCriteria(next: api.Criterion[]) {
    if (!next.length) { setMessage('Minst ett P-kriterium må være aktivt.'); return }
    setCriteria(next)
    if (fresh && !outOfScope) void search(next)
  }
  function inspect(alternative: api.Alternative) {
    listPosition.current = window.scrollY; setDetailId(alternative.id); go('detail')
  }
  function backToList() {
    if (busy) return
    go('alternatives')
    setTimeout(() => { document.getElementById(`inspect-${detailId}`)?.focus({ preventScroll: true }); window.scrollTo(0, listPosition.current) }, 0)
  }
  function activateSelection(alternative: api.Alternative, call = false) {
    if (!basis || !alternative.selectable || !fresh || busy) return
    const key = selectionKey(basis, activeTarget, alternative, loadId)
    const names = data?.dataset.family_id === 'fjordglott'
      ? Object.fromEntries(alternative.affected_employee_ids.map(person => [person, currentName(person)]))
      : undefined
    setRecords(previous => {
      const item = previous[key] || { key, basis, target: activeTarget, alternative, names, sent: false, responses: {} }
      return { ...previous, [key]: call && !item.sent ? {
        ...item, sent: true, contact: 'call', responses: Object.fromEntries(alternative.affected_employee_ids.map(person => [person, 'venter'])),
      } : item }
    })
    setSelectedKey(key)
    if (!call) { setMessage('Valgt i økten. Vaktlisten er uendret.'); go('choice') }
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
    setMessage(response ? `Svar simulert for ${selected.names?.[response.employee] || response.employee}: ${response.value}.` : 'Tilbud sendt i simuleringen. Venter på svar.')
  }
  async function previewDataset() {
    if (!data || !nextDataset || nextDataset === data.dataset.id || busy) return
    const id = ++requestId.current; setBusy('Sammenligner datagrunnlag …'); setError('')
    try {
      const value = await api.compareDatasets(data.dataset.id, nextDataset)
      if (id !== requestId.current) return
      if (value.previous.version !== data.dataset.version) {
        setComparison(null); setFailedAction('reloadDemoWeek')
        setError('Datagrunnlaget er oppdatert. Last inn gjeldende uke før du sammenligner.')
        return
      }
      setComparison(value); setFailedAction(null)
    }
    catch (e) { if (id === requestId.current) { setFailedAction('previewDataset'); setError(errorMessage(e)) } }
    finally { if (id === requestId.current) setBusy('') }
  }
  async function generateWeek(reloadSource = false) {
    if (data?.dataset.id !== 'fjordglott' || absences.length || busy) return
    const id = ++requestId.current
    setBusy('Lager forslag til ukeplan …'); setError('')
    try {
      const source = reloadSource ? await api.fetchDataset(data.dataset.id) : data
      if (id !== requestId.current) return
      if (reloadSource) loadPlan(source, [], '')
      const draft = await api.generateWeek(source.dataset.id, source.dataset.version)
      if (id !== requestId.current) return
      draftFocus.current = 'week-draft-title'
      setWeekDraft(draft); setFailedAction(null)
    } catch (e) {
      if (id !== requestId.current) return
      const outdated = e instanceof api.ApiError && e.status === 409
      if (outdated) setWeekDraft(null)
      draftFocus.current = 'action-error'
      setFailedAction(outdated || reloadSource ? 'reloadRosterSource' : 'generateWeek')
      setError(errorMessage(e))
    } finally { if (id === requestId.current) setBusy('') }
  }
  function discardDraft() {
    draftFocus.current = 'generate-week'
    setWeekDraft(null); setFailedAction(null); setError('')
  }
  async function adoptDraft() {
    if (!weekDraft || data?.dataset.id !== 'fjordglott' || absences.length || busy) return
    const id = ++requestId.current
    setBusy('Kontrollerer versjonen av ukeplanen …'); setError('')
    try {
      const draft = await api.refreshState({ dataset_id: weekDraft.dataset.id, version: weekDraft.dataset.version, absences: [] })
      if (id !== requestId.current) return
      const coverageNotice = loadPlan(draft, [], '')
      setResult(null); setMessage(`Ukeplanen brukes nå i denne demoøkten.${coverageNotice}`)
      heading.current?.focus()
    } catch (e) {
      if (id !== requestId.current) return
      draftFocus.current = 'action-error'
      if (e instanceof api.ApiError && e.status === 409) {
        setWeekDraft(null); setFailedAction('reloadRosterSource')
        setError('Ukeutkastet er utdatert. Last inn Fjordgløtt på nytt for å se et oppdatert forslag.')
      } else { setFailedAction('adoptDraft'); setError(errorMessage(e)) }
    }
    finally { if (id === requestId.current) setBusy('') }
  }
  function loadPlan(loaded: api.Dataset, kept: api.Absence[], nextTarget: string) {
    const sameWeek = data?.dataset.family_id === loaded.dataset.family_id && data.week_start === loaded.week_start
    const previousGaps = new Set(sameWeek ? data.coverage.filter(row => row.uncovered > 0).map(row => row.shift_id) : [])
    const covered = loaded.coverage.filter(row => row.required > 0 && row.uncovered === 0 && previousGaps.has(row.shift_id))
    setNewlyCovered(covered.map(row => row.shift_id))
    setData(loaded); setCalendarUpdate(null); setLoadId(value => value + 1); setAbsences(kept)
    setSelectedKey(''); setDetailId(''); setComparison(null); setWeekDraft(null); setQuickResult(false)
    setNextDataset(datasets.find(d => d.id !== loaded.dataset.id)?.id || '')
    setActiveTarget(nextTarget); setTargetDraft(''); setFormErrors({})
    const person = loaded.employees[0]?.id || ''
    setEmployee(person); setStartShift(nextShift(loaded, person)); setDays('1')
    setFailedAction(null); go('week', true)
    if (!covered.length) return ''
    return covered.length === 1
      ? ' Én tidligere udekket vakt er nå bemannet i demoen.'
      : ` ${covered.length} tidligere udekkede vakter er nå bemannet i demoen.`
  }
  async function reloadDemoWeek() {
    if (!data || busy) return
    const id = ++requestId.current
    setBusy('Laster gjeldende uke …'); setError('')
    try {
      const [loaded, list] = await Promise.all([api.fetchDataset(data.dataset.id), api.fetchDatasets()])
      const kept = preserveAbsences(absences, loaded)
      const refreshed = kept.length ? await api.refreshState({ dataset_id: loaded.dataset.id, version: loaded.dataset.version, absences: kept }) : loaded
      if (id !== requestId.current) return
      setDatasets(list)
      const coverageNotice = loadPlan(refreshed, kept, '')
      setMessage(`Gjeldende uke er lastet inn. Tidligere valg og svar ligger i økthistorikken.${coverageNotice}`)
    } catch (e) {
      if (id !== requestId.current) return
      setFailedAction('reloadDemoWeek'); setError(errorMessage(e))
    } finally { if (id === requestId.current) setBusy('') }
  }
  async function loadDataset() {
    if (!basis || !data || !comparison || comparison.next.id !== nextDataset ||
      comparison.previous.version !== data.dataset.version || busy) return
    const id = ++requestId.current; setBusy('Laster og kontrollerer nye data …'); setError('')
    try {
      const loaded = await api.fetchDataset(nextDataset)
      if (id !== requestId.current) return
      if (loaded.dataset.version !== comparison.next.version) {
        setComparison(null); setFailedAction('previewDataset')
        setError('Datasettet er oppdatert siden forhåndsvisningen. Forhåndsvis endringene på nytt.')
        return
      }
      const kept = comparison.same_family ? preserveAbsences(absences, loaded) : []
      const refreshed = await api.refreshState({ dataset_id: loaded.dataset.id, version: loaded.dataset.version, absences: kept })
      if (id !== requestId.current) return
      const removed = absences.filter(a => !kept.includes(a))
      const keptTarget = refreshed.shifts.some(s => s.id === activeTarget) ? activeTarget : ''
      const coverageNotice = loadPlan(refreshed, kept, comparison.same_family ? keptTarget : '')
      setMessage(`Nytt grunnlag er kontrollert. Tidligere valg og svar er historiske. ${comparison.same_family ?
        `${kept.length} tidligere fravær beholdt.` : 'Nytt scenario startet.'} ${removed.length ?
        `Fravær som ikke overføres: ${removed.map(a => `${a.employee_id}/${a.shift_id}`).join(', ')}.` : ''} Kjør ny vurdering.${coverageNotice}`)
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
  const directCandidates = fresh && quickResult && result.search_status === 'fullfort' && basis ? result.alternatives
    .filter(alternative => alternative.selectable && alternative.kind === 'direkte')
    .map(alternative => ({ alternative, record: records[selectionKey(basis, activeTarget, alternative, loadId)] })) : []
  const availableCalls = directCandidates.filter(({ alternative, record }) => record?.responses[alternative.candidate_id] !== 'avslått')
  const directCall = availableCalls.find(({ alternative, record }) => record?.responses[alternative.candidate_id] === 'akseptert') ||
    availableCalls.find(({ record }) => record?.contact === 'call') || availableCalls.find(({ record }) => record?.sent) || availableCalls[0]
  let morningStatus: string | undefined
  if (fresh && quickResult) {
    if (result.search_status !== 'fullfort') morningStatus = labels[result.search_status]
    else if (directCall?.record?.responses[directCall.alternative.candidate_id] === 'akseptert') {
      morningStatus = 'Erstatter takket ja i demoen'
    } else if (directCall?.record?.sent) morningStatus = 'Venter på svar fra erstatter'
    else if (directCall) morningStatus = 'Direkte erstatter foreslått'
    else if (directCandidates.length) morningStatus = 'Alle foreslåtte erstattere har avslått i demoen'
    else morningStatus = 'Ingen direkte erstatter å ringe fra denne vurderingen.'
  }
  const historical = Object.values(records).filter(record => record.key !== selected?.key)
  const isBusy = !!busy
  const currentName = (id: string) => data?.employees.find(person => person.id === id)?.name || id
  const label = personNamer(data?.employees)
  // Status og feil vises også ved knappen som startet handlingen, ikke bare øverst på siden.
  const localStatus = (running: boolean, action: FailedAction) =>
    running ? { text: busy, error: false } : failedAction === action && error ? { text: error, error: true } : null
  const workspaceClass = view === 'week' || view === 'absence' ? 'workspace workspace-calendar' : 'workspace'
  const oldDemoWeek = data?.dataset.family_id === 'fjordglott' && today >= localDay(data.week_end)
  return <div className="app-shell desktop-app">
    <a className="skip" href="#main">Hopp til innhold</a>
    <header className="app-header">
      <div className="desktop-masthead">
        <div className="header-identity">
          <AppBrand intro={intro} />
          <div className="header-source">
            {data && <strong>{data.dataset.title}</strong>}
            <p className="header-demo">Syntetiske data · ingen vaktendringer</p>
          </div>
        </div>
        <div className="header-dates">
          <div><span>I dag</span><time dateTime={today}>{fullDay.format(midnight(today))}</time></div>
          {data && <div><span>Simulert vurdering</span>
            <time dateTime={data.assessment_time}>{fullDay.format(midnight(localDay(data.assessment_time)))} kl. {localTime(data.assessment_time)}</time>
          </div>}
          {oldDemoWeek && <button className="header-refresh" disabled={isBusy} onClick={() => void reloadDemoWeek()}>Last inn denne uka</button>}
        </div>
      </div>
      <div className="navigation-bar">
        <div className="navigation-inner">
          <nav className="workflow-nav" aria-label="Arbeidsflyt">
            <button className="nav-button" aria-current={view === 'week' ? 'page' : undefined}
              disabled={isBusy} onClick={() => go('week')}>Ukesoversikt</button>
            <div className="workflow-steps">
              {([['absence', 'Fravær'], ['alternatives', 'Alternativer'], ['choice', 'Valg']] as const).map(([name, label], index) =>
                <button key={name} className="nav-button" disabled={isBusy}
                  aria-current={view === name || (name === 'alternatives' && view === 'detail') ? 'step' : undefined} onClick={() => go(name)}>
                  <span className="step-number">{index + 1}</span> {label}
                </button>)}
            </div>
          </nav>
          <nav className="utility-nav" aria-label="Sideinnganger">
            <button className="nav-button" aria-current={view === 'data' ? 'page' : undefined} disabled={isBusy}
              onClick={() => go('data')}>Datagrunnlag</button>
            <button className="nav-button mobile-preview-button" onClick={onShowMorning}>
              <span className="mobile-preview-icon" aria-hidden="true" />{morningLabel}
            </button>
          </nav>
        </div>
      </div>
    </header>
    <main id="main" className={view === 'week' || view === 'absence' ? 'calendar-view' : undefined}><h1 ref={heading} tabIndex={-1}>{pageTitles[view]}</h1>
      <div className="announcements" data-feedback={view === 'week' && !isBusy && newlyCovered.length ? 'success' : undefined}
        aria-live="polite" role="status">{busy || message}</div>
      {error && <div className="error" data-feedback="error" id="action-error" role="alert" tabIndex={-1}><strong>Handlingen kunne ikke fullføres</strong><p>{error}</p>
        <button className="secondary" disabled={isBusy} onClick={retryFailed}>
          {failedAction === 'reloadRosterSource' ? 'Last inn Fjordgløtt på nytt' : 'Prøv igjen'}
        </button></div>}
      {!data && !error && <p>Laster demodata …</p>}
      {data && <div className={workspaceClass}><div className="work">
        {view === 'week' && <WeekView data={data} today={today} absences={absences} activeTarget={activeTarget} busy={isBusy}
          draft={weekDraft} calendarStatus={calendarUpdate?.snapshot === data ? calendarUpdate.status : undefined}
          activeShiftStatus={morningStatus} newlyCovered={newlyCovered} onRegisterAbsence={() => go('absence')} onBeginShift={beginShift}
          onCompareShift={shift => compareShift(shift, !!morningStatus)} onReassess={() => { if (target) compareShift(target) }}
          onGenerate={() => void generateWeek(failedAction === 'reloadRosterSource')} onUseDraft={() => void adoptDraft()} onDiscardDraft={discardDraft}
          onRefreshCalendar={() => { if (basis) void updateCalendar(basis, data) }} />}
        {view === 'absence' && <AbsenceView data={data} today={today} busy={isBusy} formErrors={formErrors} employee={employee}
          startShift={startShift} days={days} chosenTarget={chosenTarget} preview={preview} previewError={previewError}
          onEmployee={chooseEmployee}
          onStartShift={value => { setStartShift(value); setTargetDraft(''); setFormErrors({}) }}
          onDays={value => { setDays(value); setTargetDraft('') }}
          onTarget={setTargetDraft} onSubmit={quick => void simulate(quick)} onRetryPreview={retryPreview} />}
        {view === 'alternatives' && <AlternativesView activeTarget={activeTarget} busy={isBusy} limit={limit}
          criteria={criteria} result={result} fresh={fresh} outOfScope={outOfScope} selectedId={fresh ? selected?.alternative.id : undefined}
          quickResult={quickResult} target={target} directCall={directCall} morningStatus={morningStatus} showExplanation={showExplanation}
          name={id => resultData?.employees.find(person => person.id === id)?.name || id} label={personNamer(resultData?.employees)}
          searchStatus={localStatus(busy.startsWith('Søker med grense'), 'search')}
          onCall={alternative => activateSelection(alternative, true)}
          onCallResponse={key => { setSelectedKey(key); go('choice') }} onSearchWithMove={searchWithMove}
          othersOpen={othersOpen} onLimit={setLimit} onCriteria={changeCriteria} onSearch={() => void search()}
          onGoAbsence={() => go('absence')} onOthersToggle={setOthersOpen} onInspect={inspect} />}
        {view === 'detail' && <DetailView data={data} detail={detail} result={result} resultData={resultData}
          fresh={fresh} busy={isBusy} extraExplanation={extraExplanation} onBack={backToList}
          explainStatus={localStatus(busy === 'Henter forklaring …', 'explainDifference')}
          onExplain={() => void explainDifference()} onSelect={() => { if (detail) activateSelection(detail) }} />}
        {view === 'choice' && <ChoiceView selected={selected} historical={historical} fresh={fresh} busy={isBusy}
          onOffer={updateOffer} onAlternatives={() => go('alternatives')} />}
        {view === 'data' && <DataView data={data} datasets={datasets} nextDataset={nextDataset} comparison={comparison}
          busy={isBusy} onNextDataset={value => { setNextDataset(value); setComparison(null) }}
          onPreview={() => void previewDataset()} onLoad={() => void loadDataset()} />}
      </div><aside className="context panel" aria-labelledby="context-title"><h2 id="context-title">Gjeldende grunnlag</h2>
        <p className="context-dataset">{data.dataset.title}</p>
        <p className="meta">{data.dataset.id} / v{data.dataset.version}</p>
        <p>{date(data.week_start)} – {date(data.week_end)}</p>
        <p>Registrerte fravær: {absences.length ? absences.map(a => `${label(a.employee_id)} på ${a.shift_id}`).join('; ') : 'Ingen simulerte fravær'}</p>
        {data.coverage.some(c => c.uncovered && c.shift_id !== activeTarget) && <p>Andre udekkede vakter: {data.coverage.filter(c => c.uncovered && c.shift_id !== activeTarget).map(c => `${c.shift_id}: ${c.uncovered} plass(er)`).join('; ')}. Dette søket løser bare målskiftet.</p>}
        {target && <><h3>Målskift {target.id}</h3><p>{period(target)}</p><p>Behov: {target.required_count} × <ShiftType skill={target.required_skill} /></p>
          <p><strong>Faktisk udekket: {data.coverage.find(c => c.shift_id === target.id)?.uncovered ?? 'Ukjent'} plass(er)</strong></p></>}
        <p className="meta">Valg og aksept gjennomfører ingen tildeling. Historikk, påbegynte vakter og låste tildelinger flyttes aldri.</p>
      </aside></div>}
    </main>
  </div>
}
