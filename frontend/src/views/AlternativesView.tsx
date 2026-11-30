import type * as api from '../api'
import { AlternativeCard } from '../components/AlternativeCard'
import { Badge } from '../components/Badge'
import { number } from '../format'

interface Props {
  activeTarget: string
  busy: boolean
  limit: 0 | 1
  criteria: api.Criterion[]
  result: api.Evaluation | null
  fresh: boolean
  selectedId: string | undefined
  othersOpen: boolean
  onLimit: (value: 0 | 1) => void
  onCriteria: (value: api.Criterion[]) => void
  onSearch: () => void
  onGoAbsence: () => void
  onOthersToggle: (open: boolean) => void
  onInspect: (alternative: api.Alternative) => void
}

export function AlternativesView(props: Props) {
  const { activeTarget, busy, limit, criteria, result, fresh, selectedId } = props
  const card = (alternative: api.Alternative) => <AlternativeCard key={alternative.id} alternative={alternative}
    selected={selectedId === alternative.id} criteria={result?.criteria || criteria} busy={busy} onInspect={props.onInspect} />
  const ranked = result?.alternatives.filter(a => a.rank !== null) || []
  const unsorted = result?.alternatives.filter(a => a.selectable && a.rank === null) || []
  const others = result?.alternatives.filter(a => !a.selectable) || []
  return <section className="panel"><h2>Søkeomfang og prioritering</h2>
    {!activeTarget && <p>Simuler først fravær for ett målskift. <button className="secondary" onClick={props.onGoAbsence}>Gå til Fravær</button></p>}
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
    <button disabled={!activeTarget || busy} onClick={props.onSearch}>Finn alternativer</button>
    {result && <><h2 id="result-title" tabIndex={-1}>Resultater · {result.target_shift_id}</h2>
      {!fresh && <p className="notice">Tidligere vurdering på {result.dataset_id} / v{result.version}, grense {result.search_limit}. Kjør ny vurdering på gjeldende grunnlag.</p>}
      <Badge prefix="Søkestatus" status={result.search_status} /><p>{result.message}</p>
      <p className="meta">{result.combinations_examined} kombinasjoner undersøkt · {number(result.duration_ms)} ms beregning · {result.criteria.join(' → ')}. Samme rang betyr like kriterieverdier.</p>
      <h3>Rangerte komplette forslag</h3>{ranked.map(card)}
      {!ranked.length && <p>Ingen komplette rangerte forslag på dette grunnlaget.</p>}
      {unsorted.length > 0 && <><h3>Bestått med manglende sorteringsgrunnlag</h3>{unsorted.map(card)}</>}
      <details open={props.othersOpen} onToggle={e => props.onOthersToggle(e.currentTarget.open)}>
        <summary>Øvrige undersøkbare funn ({others.length})</summary>{others.map(card)}</details>
    </>}
  </section>
}
