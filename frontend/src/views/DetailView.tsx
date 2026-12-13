import type * as api from '../api'
import { Badge } from '../components/Badge'
import { Consequences } from '../components/Consequences'
import { CostDetail } from '../components/CostDetail'
import { Explanation } from '../components/Explanation'
import { InlineStatus } from '../components/InlineStatus'
import { labels, number, period, personNamer } from '../format'

interface Props {
  data: api.Dataset
  detail: api.Alternative | undefined
  result: api.Evaluation | null
  resultData: api.Dataset | null
  fresh: boolean
  busy: boolean
  extraExplanation: api.ExplanationResponse | null
  onBack: () => void
  onExplain: () => void
  onSelect: () => void
  explainStatus: { text: string; error: boolean } | null
}

export function DetailView({ data, detail, result, resultData, fresh, busy, extraExplanation, onBack, onExplain, onSelect, explainStatus }: Props) {
  const name = personNamer((resultData || data).employees)
  const hasReference = !!result?.alternatives.some(a => a.rank === 1)
  const shiftPeriod = (shiftId: string) =>
    period((resultData || data).shifts.find(s => s.id === shiftId) || { start: data.week_start, end: data.week_end })
  return <section className="panel"><button className="secondary" onClick={onBack}>Tilbake til alternativer</button>
    {detail ? <><h2>{name(detail.candidate_id)} · {labels[detail.kind]}</h2>
      <p className="meta">Forslag {detail.id} · {result?.dataset_id} / v{result?.version}</p>
      <div className="badges"><Badge status={detail.control_status} />
        <Badge prefix="Forslagets dekning" status={detail.complete ? 'Full' : 'delvis'} /></div>
      {result?.search_status === 'avbrutt' && <p className="notice">{result.message}</p>}
      {!fresh && <p className="notice">Tidligere vurdering. Kjør ny vurdering før valg og tilbud.</p>}

      <section className="proposal"><h3>Forslag til plan · vaktlisten er uendret</h3>
        {detail.plan.map(item => <div key={item.shift_id}><strong>{item.shift_id} · {shiftPeriod(item.shift_id)}</strong>
          <p>Gjeldende: {item.before.join(', ') || 'Udekket'} → Forslag: {item.after.join(', ') || 'Udekket'}</p></div>)}
        {detail.uncovered.map(c => <p key={c.shift_id}>{c.shift_id}: {c.uncovered} udekket plass i forslaget.</p>)}</section>

      <Consequences items={detail.consequences} name={name} />

      {detail.coverage_reason && <section><h3>Hvorfor er dekningen ikke bekreftet?</h3><p>{detail.coverage_reason}</p>
        {detail.replacement_findings.map(person => <details key={person.employee_id}>
          <summary>{name(person.employee_id)} · {labels[person.control_status]}</summary>
          {person.findings.map((finding, i) => <p key={i}>{finding}</p>)}</details>)}</section>}

      <h3>Historikk · uke 1–4</h3>
      <p className="meta">Historikken er bare kontekst. Tidligere vaktmønstre beviser ikke at en ny tildeling er gjennomførbar; det avgjør regelkontrollen over.</p>
      {detail.history.map(person => <details key={person.employee_id}>
        <summary>{name(person.employee_id)} · {person.weeks.every(w => w.complete) ? 'Komplett registrert historikk' : 'Historikk ufullstendig'}</summary>
        {person.weeks.map(w => <div className="inset" key={w.week}><strong>Uke {w.week}: {period(w)}</strong>
          <p>{number(w.known_hours)} registrerte timer · vakter: {w.shift_ids.join(', ') || 'Ingen registrerte vakter'}. {w.complete ? 'Komplett' : 'Ufullstendig – tall er bare kjent delgrunnlag'}</p>
          <p>{w.source}</p><p className="meta">{w.limitation}</p></div>)}</details>)}

      <CostDetail value={detail.cost} />

      <section className="inset"><h3>Standardforklaring</h3><Explanation value={detail.explanation} />
        <button className="secondary" disabled={busy || !fresh || !hasReference} onClick={onExplain}>Forklar forskjellen</button>
        <InlineStatus value={explainStatus} />
        {!hasReference && <p>Ingen rangert referanse på dette grunnlaget.</p>}
        {extraExplanation && (extraExplanation.mode === 'ki'
          ? <><h4>KI-forklaring · generert av språkmodell</h4>
            <p className="meta">Teksten er kontrollert mot regelresultatet. Status, rangering og valg kommer fra regelkontrollen, ikke fra KI.</p>
            <Explanation value={extraExplanation.explanation} /></>
          : <><h4>Standard sammenligning · KI er ikke tilgjengelig</h4>
            <p className="meta">{extraExplanation.message}</p><Explanation value={extraExplanation.explanation} /></>)}
      </section>
      <button disabled={busy || !fresh || !detail.selectable} onClick={onSelect}>Velg alternativ</button>
      {(!detail.selectable || !fresh) && <p>Valg krever komplett dekning og bestått kontroll på gjeldende grunnlag.</p>}
    </> : <p>Velg et alternativ fra listen for å undersøke det.</p>}
  </section>
}
