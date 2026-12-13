import type * as api from '../api'
import { labels, money, number, signedMoney, type Namer } from '../format'
import { Badge } from './Badge'

interface Props {
  alternative: api.Alternative
  selected: boolean
  criteria: string[]
  busy: boolean
  onInspect: (alternative: api.Alternative) => void
  name?: Namer
}

export function AlternativeCard({ alternative, selected, criteria, busy, onInspect, name = id => id }: Props) {
  const main = alternative.consequences.find(c => c.employee_id === alternative.candidate_id)
  return <article className={`card ${selected ? 'selected' : ''}`}>
    <div className="card-head"><h3>{name(alternative.candidate_id)} · {labels[alternative.kind]}</h3>
      {alternative.rank !== null && <strong>Rang {alternative.rank}</strong>}</div>
    {selected && <p><strong>Valgt i økten</strong></p>}
    <div className="badges"><Badge status={alternative.control_status} />
      <Badge prefix="Forslagets dekning" status={alternative.coverage_status === 'full' ? 'Full' : 'delvis'} /></div>
    <p>Berørte: {alternative.affected_employee_ids.map(name).join(', ')} · vakter {alternative.affected_shift_ids.join(', ')}</p>
    <p><strong>{number(main?.hours_before ?? null)} → {number(main?.hours_after ?? null)} t</strong> registrert i arbeidsuken.</p>
    {main?.rest_after.map(r => <p key={r.shift_id}>
      Hvile ved {r.shift_id}: {r.before_hours === null ? 'ingen kjent nabovakt' : `${number(r.before_hours)} t før`}
      {' / '}{r.after_hours === null ? 'ingen kjent nabovakt' : `${number(r.after_hours)} t etter`}{r.collision && ' · kollisjon'}.</p>)}
    <p>Sortering {criteria.join(' → ')} · P1: {number(alternative.p1)} t ·
      {' '}P2: {alternative.p2 === null ? 'Uavklart' : `${number(Number(alternative.p2) * 100)} %`}</p>
    <p>Anslag: <strong>{money(alternative.cost.total)}</strong> · differanse {signedMoney(alternative.cost.difference)}</p>
    {alternative.sorting_missing.map(text => <p className="notice" key={text}>{text}</p>)}
    {alternative.consequences.flatMap(c => c.missing).map((text, i) => <p className="notice" key={i}>{text}</p>)}
    {alternative.uncovered.map(c => <p className="notice" key={c.shift_id}>{c.shift_id}: {c.uncovered} udekket plass.</p>)}
    {alternative.coverage_reason && <p>{alternative.coverage_reason}</p>}
    <button id={`inspect-${alternative.id}`} className="secondary" disabled={busy} onClick={() => onInspect(alternative)}
      aria-label={`Undersøk ${alternative.candidate_id}, ${labels[alternative.kind]}, ${alternative.affected_shift_ids.join(', ')}, forslag ${alternative.id.slice(0, 6)}`}>
      Undersøk</button>
  </article>
}
