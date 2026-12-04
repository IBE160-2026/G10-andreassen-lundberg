import { useState } from 'react'
import type * as api from '../api'
import { shiftDescription } from '../calendarDates'
import { AlternativeCard } from '../components/AlternativeCard'
import { Badge } from '../components/Badge'
import { number } from '../format'
import type { Selection } from '../session'

interface Props {
  activeTarget: string
  busy: boolean
  limit: 0 | 1
  criteria: api.Criterion[]
  result: api.Evaluation | null
  fresh: boolean
  outOfScope: boolean
  selectedId: string | undefined
  quickResult: boolean
  compact: boolean
  searchOptionsOpen: boolean
  onSearchOptionsToggle: (open: boolean) => void
  inspectedId: string
  target: api.Shift | undefined
  directCall: { alternative: api.Alternative; record?: Selection } | undefined
  name: (id: string) => string
  onCall: (alternative: api.Alternative) => void
  onCallResponse: (key: string) => void
  onSearchWithMove: () => void
  othersOpen: boolean
  onLimit: (value: 0 | 1) => void
  onCriteria: (value: api.Criterion[]) => void
  onSearch: () => void
  onGoAbsence: () => void
  onOthersToggle: (open: boolean) => void
  onInspect: (alternative: api.Alternative) => void
}

function CallCard({ target, directCall, name, busy, onCall, onCallResponse }: Pick<Props, 'name' | 'busy' | 'onCall' | 'onCallResponse'> & {
  target: api.Shift
  directCall: NonNullable<Props['directCall']>
}) {
  const { alternative, record } = directCall
  const candidate = name(alternative.candidate_id)
  return <article className="card call-card" aria-labelledby="direct-candidate">
    <h2 id="direct-candidate">{candidate}</h2>
    <p>{shiftDescription(target)}</p>
    <Badge status={alternative.control_status} />
    <button id="direct-contact-action" className="call-now" disabled={busy}
      onClick={() => record?.sent ? onCallResponse(record.key) : onCall(alternative)}>
      {record?.sent ? 'Registrer svar' : 'Ring nå'}
    </button>
    {record?.sent
      ? <p aria-live="polite">{record.contact === 'call' ? 'Anrop' : 'Tilbud'} til {candidate} simulert. {record.responses[alternative.candidate_id] === 'akseptert' ? 'Takker ja i demoen.' : 'Avventer svar.'}</p>
      : <p className="meta">Anropet simuleres. Kandidaten må bekrefte at vakten kan tas.</p>}
    <h3>Hvorfor {candidate}?</h3>
    <p>{alternative.explanation.short_answer}</p>
    {alternative.rank === null && <p>Sorteringsgrunnlag mangler.</p>}
  </article>
}

export function AlternativesView(props: Props) {
  const { activeTarget, busy, limit, criteria, result, fresh, outOfScope, selectedId } = props
  const [inspectedCandidate, setInspectedCandidate] = useState(props.inspectedId)
  const card = (alternative: api.Alternative) => <AlternativeCard key={alternative.id} alternative={alternative}
    selected={selectedId === alternative.id} criteria={result?.criteria || criteria} busy={busy} onInspect={props.onInspect} />
  const ranked = result?.alternatives.filter(a => a.rank !== null) || []
  const unsorted = result?.alternatives.filter(a => a.selectable && a.rank === null) || []
  const others = result?.alternatives.filter(a => !a.selectable) || []
  const quickComplete = fresh && props.quickResult && result?.search_status === 'fullfort'
  const showDisclosure = props.compact && props.quickResult && limit === 0
  const showOptions = !showDisclosure || props.searchOptionsOpen
  const candidates = [...ranked, ...unsorted]
  const mobileCandidate = candidates.find(alternative => alternative.id === inspectedCandidate) ?? candidates[0]
  const searchButton = <button disabled={!activeTarget || busy || outOfScope} onClick={props.onSearch}>Finn alternativer</button>
  const searchSettings = <>
    <label htmlFor="search-limit">Søkegrense</label>
    <select id="search-limit" value={limit} disabled={busy} onChange={e => props.onLimit(Number(e.target.value) as 0 | 1)}>
      <option value="0">0 · Direkte erstattere</option><option value="1">1 · Også én flytting</option></select>
    <fieldset><legend>Aktive sorteringskriterier</legend>{(['P1', 'P2'] as const).map(c => <label key={c} className="radio-row">
      <input type="checkbox" disabled={busy} checked={criteria.includes(c)}
        onChange={e => props.onCriteria(e.target.checked ? [...criteria, c] : criteria.filter(x => x !== c))} />
      <span>{c === 'P1' ? 'P1 · Færrest planlagte uketimer' : 'P2 · Lavest andel av avtalte timer'}</span></label>)}</fieldset>
    {criteria.length === 2 && <><label htmlFor="criteria-order">Prioritert rekkefølge</label>
      <select id="criteria-order" value={criteria.join(',')} disabled={busy} onChange={e => props.onCriteria(e.target.value.split(',') as api.Criterion[])}>
        <option value="P1,P2">P1 → P2</option><option value="P2,P1">P2 → P1</option></select></>}
    <p className="meta">Minst ett kriterium. Kostnad og historikk endrer ikke rangeringen. Grenseendring krever nytt søk.</p>
  </>
  return <section className="panel">
    {quickComplete && props.directCall && props.target && <CallCard target={props.target} directCall={props.directCall}
      name={props.name} busy={busy} onCall={props.onCall} onCallResponse={props.onCallResponse} />}
    {quickComplete && !props.directCall && <div className="inset">
      <p id="compact-result-title" tabIndex={-1}>Ingen direkte erstatter å ringe fra denne vurderingen.</p>
      {limit === 0 && <button className="secondary" disabled={busy} onClick={props.onSearchWithMove}>Undersøk andre alternativer med grense 1</button>}
    </div>}
    {!showOptions && fresh && result && result.search_status !== 'fullfort' && <>
      <Badge prefix="Søkestatus" status={result.search_status} />
      <p id="compact-result-title" tabIndex={-1}>{result.message}</p>
    </>}
    {showDisclosure && <button className="secondary" aria-expanded={showOptions} aria-controls="search-options"
      onClick={() => props.onSearchOptionsToggle(!showOptions)}>
      {showOptions ? 'Skjul alternativer' : 'Se alternativer'}
    </button>}
    <div id="search-options" hidden={!showOptions}>
    {!props.compact && <h2>Søkeomfang og prioritering</h2>}
    {!activeTarget && <p>Simuler først fravær for ett målskift. <button className="secondary" onClick={props.onGoAbsence}>Gå til Fravær</button></p>}
    {props.compact ? activeTarget && <details><summary>Søkeinnstillinger</summary>{searchSettings}{fresh && searchButton}</details> : searchSettings}
    {(!props.compact || (activeTarget && !fresh)) && searchButton}
    {result && <><h2 id="result-title" tabIndex={-1}>Resultater · {result.target_shift_id}</h2>
      {!fresh && <p className="notice">Tidligere vurdering på {result.dataset_id} / v{result.version}, grense {result.search_limit}. Kjør ny vurdering på gjeldende grunnlag.</p>}
      <Badge prefix="Søkestatus" status={result.search_status} /><p>{result.message}</p>
      <p className="meta">{result.combinations_examined} kombinasjoner undersøkt · {number(result.duration_ms)} ms beregning · {result.criteria.join(' → ')}. Samme rang betyr like kriterieverdier.</p>
      {props.compact ? mobileCandidate && <>
        {candidates.length > 1 && <>
          <label htmlFor="result-candidate">Velg forslag</label>
          <select id="result-candidate" value={mobileCandidate.id} onChange={event => setInspectedCandidate(event.target.value)}>
            {candidates.map(alternative => <option key={alternative.id} value={alternative.id}>
              {alternative.rank === null ? 'Urangert' : `Rang ${alternative.rank}`} · {props.name(alternative.candidate_id)}
              {alternative.kind === 'flytting' && ' · én flytting'}
            </option>)}
          </select>
        </>}
        {card(mobileCandidate)}
      </> : <>
        <h3>Rangerte komplette forslag</h3>{ranked.map(card)}
        {unsorted.length > 0 && <><h3>Bestått med manglende sorteringsgrunnlag</h3>{unsorted.map(card)}</>}
      </>}
      {!ranked.length && result.search_status === 'fullfort' && <p>Ingen komplette rangerte forslag på dette grunnlaget.</p>}
      <details open={props.othersOpen} onToggle={e => props.onOthersToggle(e.currentTarget.open)}>
        <summary>Øvrige undersøkbare funn ({others.length})</summary>{others.map(card)}</details>
    </>}
    </div>
  </section>
}
