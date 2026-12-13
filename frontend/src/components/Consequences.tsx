import type * as api from '../api'
import { date, labels, number, type Namer } from '../format'
import { Badge } from './Badge'

function restText(hours: api.DecimalValue | null, known: boolean, relation: string, shift: string | null) {
  if (hours === null) return known ? 'ingen nabovakt i komplett grunnlag' : 'uavklart nabogrunnlag'
  return `${number(hours)} t ${relation} ${shift}`
}

export function Consequences({ items, name = id => id }: { items: api.Consequence[]; name?: Namer }) {
  return <>{items.map(person => <section className="inset" key={person.employee_id}>
    <h3>{name(person.employee_id)} · konsekvenser</h3>
    <Badge status={person.control_status} />
    <p>Registrerte timer før → etter: <strong>{number(person.hours_before)} → {number(person.hours_after)} t</strong>
      {!person.hours_complete && ' · ufullstendig arbeidsgrunnlag, ingen bekreftet total'}</p>
    <p className="meta">Arbeidsperiode: {date(person.period_start)} – {date(person.period_end)}. Kilde: vakter i dataversjonen.</p>
    <h4>Hvile før og etter forslaget</h4>
    {(['rest_before', 'rest_after'] as const).map(key => <div key={key}>
      <strong>{key === 'rest_before' ? 'Før' : 'Etter'}</strong>
      {person[key].map(rest => <p key={rest.shift_id}>
        {rest.shift_id}: før {restText(rest.before_hours, rest.before_known, 'fra', rest.previous_shift_id)};
        {' '}etter {restText(rest.after_hours, rest.after_known, 'til', rest.next_shift_id)}.
        {rest.collision && ' Kjent kollisjon; hvile er ikke bekreftet.'}
        {(!rest.before_known || !rest.after_known) && ' Nødvendig øvrig arbeidsgrunnlag er ufullstendig.'}</p>)}
    </div>)}
    <h4>{person.rules[0]?.rule_set ?? 'R1–R5'}</h4>
    <div className="rule-list">{person.rules.map(rule => <div key={rule.rule}>
      <strong>{rule.rule} · {labels[rule.status]}</strong><p className="meta">Kategori: {rule.category}</p><p>{rule.value}</p><p>{rule.explanation}</p>
      <details><summary>Kilde og begrensning for {rule.rule}</summary><p>{rule.source}</p><p>{rule.limitation}</p></details>
    </div>)}</div>
  </section>)}</>
}
