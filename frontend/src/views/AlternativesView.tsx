import type * as api from '../api'
import { explainContext } from '../api'
import { AlternativeCard } from '../components/AlternativeCard'
import { Badge } from '../components/Badge'
import { ContextExplanation } from '../components/ContextExplanation'
import { InlineStatus } from '../components/InlineStatus'
import { ShiftDescription } from '../components/ShiftType'
import { number } from '../format'
import { basisKey, type Selection } from '../session'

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
  target: api.Shift | undefined
  directCall: { alternative: api.Alternative; record?: Selection } | undefined
  showExplanation: boolean
  morningStatus?: string
  name: (id: string) => string
  /** «Navn (ID)» for alternativkortene. */
  label: (id: string) => string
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
  searchStatus: { text: string; error: boolean } | null
}

function CallCard({ target, directCall, name, busy, onCall, onCallResponse, explanation }: Pick<Props, 'name' | 'busy' | 'onCall' | 'onCallResponse'> & {
  target: api.Shift
  directCall: NonNullable<Props['directCall']>
  explanation: React.ReactNode
}) {
  const { alternative, record } = directCall
  const candidate = name(alternative.candidate_id)
  return <article className="card call-card" aria-labelledby="direct-candidate">
    <div className="call-heading">
      <div><p className="call-shift" id="direct-shift"><ShiftDescription shift={target} /></p><h2 id="direct-candidate">{candidate}</h2></div>
      <Badge status={alternative.control_status} />
    </div>
    <div className="call-action">
      <button id="direct-contact-action" className="call-now" aria-describedby="direct-candidate direct-shift direct-contact-status" disabled={busy}
        onClick={() => record?.sent ? onCallResponse(record.key) : onCall(alternative)}>
        {record?.sent ? 'Registrer svar' : 'Ring nå'}
      </button>
      <p id="direct-contact-status" aria-live="polite" className={record?.sent ? undefined : 'meta'}>
        {record?.sent
          ? `${record.contact === 'call' ? 'Anrop' : 'Tilbud'} til ${candidate} simulert. ${record.responses[alternative.candidate_id] === 'akseptert' ? 'Takker ja i demoen.' : 'Avventer svar.'}`
          : 'Anropet simuleres. Kandidaten må bekrefte at vakten kan tas.'}
      </p>
    </div>
    <div className="call-reason">
      {explanation}
      {alternative.rank === null && <p>Sorteringsgrunnlag mangler.</p>}
    </div>
  </article>
}

export function AlternativesView(props: Props) {
  const { activeTarget, busy, limit, criteria, result, fresh, outOfScope, selectedId } = props
  const card = (alternative: api.Alternative) => <AlternativeCard key={alternative.id} alternative={alternative}
    selected={selectedId === alternative.id} criteria={result?.criteria || criteria} busy={busy} onInspect={props.onInspect} name={props.label} />
  const ranked = result?.alternatives.filter(a => a.rank !== null) || []
  const unsorted = result?.alternatives.filter(a => a.selectable && a.rank === null) || []
  const others = result?.alternatives.filter(a => !a.selectable) || []
  const quick = fresh && props.quickResult && result
  const noProposal = fresh && !quick && !ranked.length && !unsorted.length
  const alternative = props.directCall?.alternative
  const quickExplanation = quick && <ContextExplanation
    key={JSON.stringify([basisKey(quick, quick.target_shift_id), quick.search_limit, quick.criteria, alternative?.id])}
    title={alternative ? `Hvorfor ${props.name(alternative.candidate_id)}?` : 'Forklaring av fraværssøket'}
    summary={alternative?.explanation.short_answer ?? quick.summary_explanation?.short_answer ?? quick.message}
    initiallyOpen={props.showExplanation} request={() => explainContext(quick, alternative?.id ?? null)} />
  return <div className="alternatives-view">
    {quick && props.directCall && props.target && <CallCard target={props.target} directCall={props.directCall} explanation={quickExplanation}
      name={props.name} busy={busy} onCall={props.onCall} onCallResponse={props.onCallResponse} />}
    {quick && !props.directCall && <div className="inset call-empty">
      {props.target && <p className="call-shift"><ShiftDescription shift={props.target} /></p>}
      <p id="direct-result-empty" className="outcome-feedback" data-feedback={busy ? undefined : 'warning'} tabIndex={-1}>{props.morningStatus}</p>
      {limit === 0 && quick.search_status === 'fullfort' && <button className="secondary" disabled={busy}
        onClick={props.onSearchWithMove}>Undersøk andre alternativer med grense 1</button>}
      {quickExplanation}
    </div>}
    <section className="panel search-panel" aria-labelledby="search-settings">
      <h2 id="search-settings">Søkeomfang og prioritering</h2>
      {!activeTarget && <p>Simuler først fravær for ett målskift. <button className="secondary" onClick={props.onGoAbsence}>Gå til Fravær</button></p>}
      <div className="search-options">
        <fieldset className="choice-fieldset" disabled={busy}>
          <legend>Søkegrense</legend>
          {([0, 1] as const).map(value => <label className="radio-row radio-choice" key={value}>
            <input type="radio" name="search-limit" value={value} checked={limit === value} onChange={() => props.onLimit(value)} />
            <span>{value === 0 ? '0 · Direkte erstattere' : '1 · Også én flytting'}</span>
          </label>)}
        </fieldset>
        <div>
          <fieldset>
            <legend>Aktive sorteringskriterier</legend>
            {(['P1', 'P2'] as const).map(c => <label key={c} className="radio-row">
              <input type="checkbox" disabled={busy} checked={criteria.includes(c)}
                onChange={e => props.onCriteria(e.target.checked ? [...criteria, c] : criteria.filter(x => x !== c))} />
              <span>{c === 'P1' ? 'P1 · Færrest planlagte uketimer' : 'P2 · Lavest andel av avtalte timer'}</span>
            </label>)}
          </fieldset>
          {criteria.length === 2 && <fieldset className="choice-fieldset" disabled={busy}>
            <legend>Prioritert rekkefølge</legend>
            {(['P1', 'P2'] as const).map(first => <label className="radio-row radio-choice" key={first}>
              <input type="radio" name="criteria-order" value={first} checked={criteria[0] === first}
                onChange={() => props.onCriteria(first === 'P1' ? ['P1', 'P2'] : ['P2', 'P1'])} />
              <span>{first} først</span>
            </label>)}
          </fieldset>}
        </div>
      </div>
      <p className="meta">Minst ett kriterium. Kostnad og historikk endrer ikke rangeringen. Grenseendring krever nytt søk.</p>
      <button disabled={!activeTarget || busy || outOfScope} onClick={props.onSearch}>Finn alternativer</button>
      <InlineStatus value={props.searchStatus} />
    </section>
    {result && <section className="panel candidate-results" aria-labelledby="result-title"><h2 id="result-title" tabIndex={-1}>Resultater · {result.target_shift_id}</h2>
      {!fresh && <p className="notice">Tidligere vurdering på {result.dataset_id} / v{result.version}, grense {result.search_limit}. Kjør ny vurdering på gjeldende grunnlag.</p>}
      <Badge prefix="Søkestatus" status={result.search_status} />
      <p className={result.search_status === 'avbrutt' ? 'notice' : undefined}
        data-feedback={result.search_status === 'avbrutt' && fresh && !quick && !busy ? 'warning' : undefined}>{result.message}</p>
      <p className="meta">{result.combinations_examined} kombinasjoner undersøkt · {number(result.duration_ms)} ms beregning · {result.criteria.join(' → ')}. Samme rang betyr like kriterieverdier.</p>
      <h3>Rangerte komplette forslag</h3>
      {ranked.length > 0 && <div className="candidate-grid">{ranked.map(card)}</div>}
      {!ranked.length && result.search_status === 'fullfort' && <p className={noProposal ? 'notice' : undefined}
        data-feedback={noProposal && !busy ? 'warning' : undefined}>Ingen komplette rangerte forslag på dette grunnlaget.</p>}
      {!ranked.length && result.search_status === 'avbrutt' && <p>Ingen komplette rangerte forslag blant alternativene som ble undersøkt.</p>}
      {unsorted.length > 0 && <><h3>Bestått med manglende sorteringsgrunnlag</h3><div className="candidate-grid">{unsorted.map(card)}</div></>}
      <details open={props.othersOpen} onToggle={e => props.onOthersToggle(e.currentTarget.open)}>
        <summary>Øvrige undersøkbare funn ({others.length})</summary>{others.map(card)}</details>
    </section>}
  </div>
}
