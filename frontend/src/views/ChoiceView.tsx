import { useRef, useState } from 'react'
import { Badge } from '../components/Badge'
import { labels, planSummary } from '../format'
import { offerStatus, type Selection } from '../session'

export type OfferResponse = { employee: string; value: 'akseptert' | 'avslått' }

interface Props {
  selected: Selection | null
  historical: Selection[]
  fresh: boolean
  busy: boolean
  compact: boolean
  onOffer: (response?: OfferResponse) => void
  onAlternatives: () => void
}

function contactStatus(selection: Selection) {
  if (!selection.sent) return ''
  return selection.contact === 'call' ? 'Anrop simulert. ' : 'Tilbud sendt i simuleringen. '
}

export function ChoiceView({ selected, historical, fresh, busy, compact, onOffer, onAlternatives }: Props) {
  const [personToAnswer, setPersonToAnswer] = useState('')
  const replyAction = useRef<HTMLButtonElement>(null)
  const name = (id: string) => selected?.names?.[id] || id
  const affected = selected?.alternative.affected_employee_ids ?? []
  const activePerson = affected.includes(personToAnswer) ? personToAnswer : affected[0]
  const visiblePeople = compact ? affected.filter(person => person === activePerson && selected?.sent) : affected
  const backToAlternatives = <button className="secondary" onClick={onAlternatives}>Undersøk et annet alternativ</button>
  const groupSecondaryActions = compact && !!selected && historical.length > 0

  function sendOffer() {
    onOffer()
    if (compact) requestAnimationFrame(() => replyAction.current?.focus())
  }
  const history = <details><summary>Tidligere valg ({historical.length})</summary>
      {historical.length ? historical.map(record => <article className="inset" key={record.key}>
        <h3>{record.names?.[record.alternative.candidate_id] || record.alternative.candidate_id} · {labels[record.alternative.kind]}</h3>
        <p>{record.basis.dataset_id} / v{record.basis.version} · {record.target}</p>
        <p>Plan: {planSummary(record.alternative)} · forslag {record.alternative.id.slice(0, 6)}</p>
        <p>Fravær: {record.basis.absences.map(a => `${a.employee_id}/${a.shift_id}`).join(', ')}</p>
        <p>{contactStatus(record)}{offerStatus(record)}</p>
        {record.alternative.affected_employee_ids.map(p => <p key={p}>{record.names?.[p] || p}: {record.responses[p] || 'Aksept ikke simulert'}</p>)}
      </article>) : <p>Ingen tidligere valg i denne økten.</p>}</details>

  return <section className="panel"><h2>Gjeldende øktvalg</h2>
    {selected ? <><h3>{name(selected.alternative.candidate_id)} · {labels[selected.alternative.kind]}</h3>
      <p>{selected.basis.dataset_id} / v{selected.basis.version} · målskift {selected.target}</p>
      <p>Plan: {planSummary(selected.alternative)} · forslag {selected.alternative.id.slice(0, 6)}</p>
      <p>Valgt i økten. Vaktlisten er uendret.</p><Badge status={selected.alternative.control_status} />
      <h3>Tilbudssimulering</h3><p>{contactStatus(selected)}{offerStatus(selected)}</p>
      {!fresh && <p className="notice">Kjør ny vurdering før videre tilbudssimulering.</p>}
      {(!compact || !selected.sent) && <button disabled={busy || selected.sent || !fresh} onClick={sendOffer}>Simuler tilbud</button>}
      {compact && selected.sent && affected.length > 1 && <>
        <label htmlFor="response-person">Svar fra</label>
        <select id="response-person" value={activePerson} onChange={event => setPersonToAnswer(event.target.value)}>
          {affected.map(person => <option value={person} key={person}>{name(person)}</option>)}
        </select>
      </>}
      {visiblePeople.map(person => <div className="inset" key={person}><h4>{name(person)}</h4>
        <p>Svar: {selected.sent ? selected.responses[person] || 'venter' : 'Aksept ikke simulert'}</p>
        <div className="actions">
          <button className="secondary" ref={compact ? replyAction : undefined} disabled={busy || !selected.sent || !fresh} onClick={() => onOffer({ employee: person, value: 'akseptert' })}>Simuler aksept for {name(person)}</button>
          <button className="secondary" disabled={busy || !selected.sent || !fresh} onClick={() => onOffer({ employee: person, value: 'avslått' })}>Simuler avslag for {name(person)}</button>
        </div></div>)}
      {!groupSecondaryActions && backToAlternatives}
    </> : <p>Ingen gjeldende valg. Undersøk et komplett, bestått alternativ og velg det. <button className="secondary" onClick={onAlternatives}>Til alternativer</button></p>}
    {groupSecondaryActions ? <details><summary>Flere valg</summary>{backToAlternatives}{history}</details>
      : (!compact || historical.length > 0) && history}
    <p className="meta">Valg og svar lever i aktiv fane. Lukking avslutter økten.</p>
  </section>
}
