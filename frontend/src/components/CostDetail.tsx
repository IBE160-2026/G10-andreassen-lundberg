import type * as api from '../api'
import { money, number, period, rate, signedMoney } from '../format'

function Assignments({ items }: { items: api.CostAssignment[] }) {
  return <>{items.map((item, index) => <div className="inset" key={`${item.employee_id}-${item.shift_id}-${index}`}>
    <strong>{item.employee_id} på {item.shift_id}: {money(item.amount)}</strong>
    {item.segments.map((segment, i) => <p key={i}>{period(segment)}: {number(segment.hours)} t ×
      {' '}({rate(segment.rate)} + {rate(segment.supplement)} per time) = {money(segment.amount)}</p>)}
    {item.missing.map(m => <p key={m}>{m}</p>)}
  </div>)}</>
}

export function CostDetail({ value }: { value: api.Cost }) {
  return <section><h3>Kostnadsanslag · {value.currency}</h3>
    <dl className="facts">
      <div><dt>Forslag</dt><dd>{money(value.total)}</dd></div>
      <div><dt>Tilsvarende referanse</dt><dd>{money(value.reference)}</dd></div>
      <div><dt>Differanse</dt><dd>{signedMoney(value.difference)}</dd></div>
    </dl>
    {!value.complete && <p className="notice">Ufullstendig kjent delsum: {money(value.known_subtotal)}. {value.missing.join(' ')}</p>}
    <details><summary>Timer, satser og tillegg</summary>
      <h4>Forslagets tildelinger</h4><Assignments items={value.assignments} />
      <h4>Referansens aktive tildelinger</h4>
      {value.reference_assignments.length
        ? <Assignments items={value.reference_assignments} />
        : <p>Ingen aktive berørte tildelinger. Fraværskostnad er utelatt.</p>}
    </details>
    {value.omitted.map(text => <p className="meta" key={text}>{text}</p>)}
  </section>
}
