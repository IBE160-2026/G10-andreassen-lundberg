import { Badge } from '../components/Badge'
import { labels, planSummary } from '../format'
import { offerStatus, type Selection } from '../session'

export type OfferResponse = { employee: string; value: 'akseptert' | 'avslått' }

interface Props {
  selected: Selection | null
  historical: Selection[]
  fresh: boolean
  busy: boolean
  onOffer: (response?: OfferResponse) => void
  onAlternatives: () => void
}

export function ChoiceView({ selected, historical, fresh, busy, onOffer, onAlternatives }: Props) {
  return <section className="panel"><h2>Gjeldende øktvalg</h2>
    {selected ? <><h3>{selected.alternative.candidate_id} · {labels[selected.alternative.kind]}</h3>
      <p>{selected.basis.dataset_id} / v{selected.basis.version} · målskift {selected.target}</p>
      <p>Plan: {planSummary(selected.alternative)} · forslag {selected.alternative.id.slice(0, 6)}</p>
      <p>Valgt i økten. Vaktlisten er uendret.</p><Badge status={selected.alternative.control_status} />
      <h3>Tilbudssimulering</h3><p>{selected.sent && 'Tilbud sendt i simuleringen. '}{offerStatus(selected)}</p>
      {!fresh && <p className="notice">Kjør ny vurdering før videre tilbudssimulering.</p>}
      <button disabled={busy || selected.sent || !fresh} onClick={() => onOffer()}>Simuler tilbud</button>
      {selected.alternative.affected_employee_ids.map(person => <div className="inset" key={person}><h4>{person}</h4>
        <p>Svar: {selected.sent ? selected.responses[person] || 'venter' : 'Aksept ikke simulert'}</p>
        <div className="actions">
          <button className="secondary" disabled={busy || !selected.sent || !fresh} onClick={() => onOffer({ employee: person, value: 'akseptert' })}>Simuler aksept for {person}</button>
          <button className="secondary" disabled={busy || !selected.sent || !fresh} onClick={() => onOffer({ employee: person, value: 'avslått' })}>Simuler avslag for {person}</button>
        </div></div>)}
      <button className="secondary" onClick={onAlternatives}>Undersøk et annet alternativ</button>
    </> : <p>Ingen gjeldende valg. Undersøk et komplett, bestått alternativ og velg det. <button className="secondary" onClick={onAlternatives}>Til alternativer</button></p>}
    <details><summary>Tidligere valg ({historical.length})</summary>
      {historical.length ? historical.map(record => <article className="inset" key={record.key}>
        <h3>{record.alternative.candidate_id} · {labels[record.alternative.kind]}</h3>
        <p>{record.basis.dataset_id} / v{record.basis.version} · {record.target}</p>
        <p>Plan: {planSummary(record.alternative)} · forslag {record.alternative.id.slice(0, 6)}</p>
        <p>Fravær: {record.basis.absences.map(a => `${a.employee_id}/${a.shift_id}`).join(', ')}</p>
        <p>{record.sent && 'Tilbud sendt i simuleringen. '}{offerStatus(record)}</p>
        {record.alternative.affected_employee_ids.map(p => <p key={p}>{p}: {record.responses[p] || 'Aksept ikke simulert'}</p>)}
      </article>) : <p>Ingen tidligere valg i denne økten.</p>}</details>
    <p className="meta">Valg og svar lever i aktiv fane. Lukking avslutter økten.</p>
  </section>
}
