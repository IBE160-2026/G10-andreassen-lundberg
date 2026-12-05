import { useEffect, useState } from 'react'
import * as api from '../api'
import { number } from '../format'

type MorningResponse = 'idle' | 'waiting' | 'accepted'

type MorningHelpProps = {
  input: api.EvaluationInput
  result: api.Evaluation
  candidate?: api.Alternative
  response: MorningResponse
  hasDeclines: boolean
  name: (id: string) => string
  onExpired: (error: api.ApiError) => void
}

function nextStep(candidateName: string | undefined, response: MorningResponse, uncovered?: number) {
  if (!candidateName) {
    if (uncovered === 0) return ''
    if (uncovered !== undefined && uncovered > 1) return 'Avklar bemanningen manuelt.'
    return 'Vurder omfordeling i fullversjonen på PC.'
  }
  if (response === 'accepted') return 'Oppdater vaktplanen når avtalen er bekreftet.'
  if (response === 'waiting') return 'Registrer svaret fra kandidaten.'
  return 'Bekreft med kandidaten.'
}

const ruleTopics: Record<string, string> = {
  R1: 'kompetanse', R2: 'tilgjengelighet', R3: 'overlapp med andre vakter',
  R4: 'hviletid', R5: 'samlet arbeidstid',
}

function blockedTopics(alternatives: api.Alternative[]) {
  const failedRules = alternatives.filter(alternative => alternative.kind === 'direkte' && !alternative.selectable)
    .flatMap(alternative => alternative.consequences)
    .flatMap(person => person.rules)
    .filter(rule => rule.status === 'regelavvik' || rule.status === 'uavklart')
  const topics = [...new Set(failedRules.map(rule => ruleTopics[rule.rule]).filter(Boolean))].slice(0, 2)
  return topics.join(' og ')
}

type HistoryWeek = api.Alternative['history'][number]['weeks'][number]

function MorningHours({ work, previousWeek }: { work?: api.Consequence; previousWeek?: HistoryWeek }) {
  const rows = work?.hours_complete ? [
    { label: 'Planlagt', hours: work.hours_before },
    { label: 'Med vakta', hours: work.hours_after },
  ] : []
  const maximum = Math.max(40, ...rows.map(row => Number(row.hours)))

  return <figure className="morning-metric" aria-label="Ukestimer">
    <figcaption>Ukestimer{rows.length > 0 && <span className="meta">0–{number(maximum)} t</span>}</figcaption>
    {rows.length > 0 ? <dl>{rows.map(row => <div className="morning-metric-row morning-chart-row" key={row.label}>
      <dt>{row.label}</dt>
      <dd>{number(row.hours)} t<span className="morning-chart-track" aria-hidden="true">
        <span className="morning-chart-fill" style={{ inlineSize: `${Number(row.hours) / maximum * 100}%` }} />
      </span></dd>
    </div>)}</dl> : <p className="morning-metric-note">Uavklarte uketimer.</p>}
    {previousWeek && <p className="morning-metric-note">Forrige uke
      <strong>{number(previousWeek.known_hours)} t registrert</strong>
      {!previousWeek.complete && <span>Ufullstendig grunnlag</span>}
    </p>}
  </figure>
}

function restText(hours: api.DecimalValue | null, known: boolean) {
  if (!known) return 'Uavklart'
  return hours === null ? 'Ingen nabovakt' : `${number(hours)} t`
}

function MorningRest({ rest }: { rest?: api.Rest }) {
  const hasNoNeighbours = rest && rest.before_known && rest.after_known &&
    rest.before_hours === null && rest.after_hours === null
  return <figure className="morning-metric" aria-label="Hvile rundt vakta">
    <figcaption>Hvile rundt vakta</figcaption>
    {!rest || rest.collision ? <p className="morning-metric-note">Hviletid uavklart.</p> : hasNoNeighbours
      ? <p className="morning-metric-note">Ingen nabovakter registrert.</p>
      : <dl>
        <div className="morning-metric-row"><dt>Før vakta</dt><dd>{restText(rest.before_hours, rest.before_known)}</dd></div>
        <div className="morning-metric-row"><dt>Etter vakta</dt><dd>{restText(rest.after_hours, rest.after_known)}</dd></div>
      </dl>}
  </figure>
}

function staffingText(uncovered: number | undefined, response: MorningResponse) {
  if (uncovered === undefined) return ''
  if (uncovered === 0) return 'Vakta er dekket i planen.'
  const count = uncovered === 1 ? 'én person' : `${uncovered} personer`
  return response === 'accepted' ? `Planen mangler fortsatt ${count} til vakta.` : `Vakta mangler ${count}.`
}

export function MorningHelp({ input, result, candidate, response, hasDeclines, name, onExpired }: MorningHelpProps) {
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)
  const [explanation, setExplanation] = useState<api.ExplanationResponse | null>()
  const alternativeId = candidate?.id
  const candidateName = candidate && name(candidate.candidate_id)
  const work = candidate?.consequences.find(person => person.employee_id === candidate.candidate_id)
  const rest = work?.rest_after.find(item => item.shift_id === input.target_shift_id)
  const previousWeek = candidate?.history.find(person => person.employee_id === candidate.candidate_id)?.weeks.at(-1)
  const coverage = result.coverage.find(item => item.shift_id === input.target_shift_id)

  useEffect(() => {
    if (!requested || !alternativeId || explanation !== undefined) return
    const controller = new AbortController()
    api.explain(input, alternativeId, controller.signal).then(result => {
      if (!controller.signal.aborted) setExplanation(result)
    }).catch(error => {
      if (controller.signal.aborted) return
      if (error instanceof api.ApiError && error.status === 409) onExpired(error)
      else setExplanation(null)
    })
    return () => controller.abort()
  }, [requested, alternativeId, input, explanation, onExpired])

  const uncovered = coverage?.uncovered
  const staffing = staffingText(uncovered, response)
  const outcome = response === 'accepted' || uncovered === 0 ? '' : candidateName ? 'Forslaget dekker vakta.'
    : uncovered !== undefined && uncovered > 1 ? 'Søket kan vurdere én ledig plass om gangen.'
    : result.search_status !== 'fullfort' ? 'Søket ga ingen ferdig vurdering.'
    : hasDeclines ? 'Alle direkte forslag er avslått.'
    : 'Ingen bekreftet direkte erstatter.'
  const readable = (text: string) => text.replaceAll(input.target_shift_id, 'denne vakta').replace(/\b[A-Z]\d{2}\b/g, name)
  const model = explanation?.mode === 'ki' ? explanation.explanation : null
  const reasons = !candidate && !hasDeclines && result.search_status === 'fullfort' ? blockedTopics(result.alternatives) : ''
  const source = requested && alternativeId && explanation === undefined ? 'Henter KI …'
    : model ? 'KI-forklaring' : 'Regelbasert'
  const fallbackReason = explanation === null ? 'KI-forklaringen kunne ikke lastes.'
    : explanation?.mode === 'standard' ? explanation.message : ''

  function toggleHelp() {
    if (!open) {
      setRequested(true)
      if (explanation === null) setExplanation(undefined)
    }
    setOpen(!open)
  }

  return <div className="morning-help">
    <button type="button" className="secondary" aria-expanded={open} aria-controls="morning-help-panel"
      onClick={toggleHelp}>KI-hjelp</button>
    <section id="morning-help-panel" className="morning-help-panel" aria-label="Hjelp til vurderingen" hidden={!open}>
      {open && <>
        <p className="morning-help-summary">
          {staffing && <><strong>{staffing}</strong>{' '}</>}
          {outcome && <>{outcome}{' '}</>}
          {nextStep(candidateName, response, uncovered)}
        </p>
        {candidate && <div className="morning-metrics">
          <MorningRest rest={rest} />
          <MorningHours work={work} previousWeek={previousWeek} />
        </div>}
        {reasons && <p className="meta morning-help-finding">Avvik eller mangler i {reasons}.</p>}
        <details className="morning-help-details">
          <summary>Mer om vurderingen <span className="meta" aria-hidden="true">{source}</span></summary>
          <p>Ved direkte søk sjekker VaktMatch kompetanse, tilgjengelighet for hele vakta, overlapp,
            hviletid og uketimer i demoplanen.</p>
          {previousWeek && <p>Historikken for forrige uke kommer fra {previousWeek.source}.
            Timene viser registrerte vakter. Faktisk utført arbeid kan bekreftes separat.</p>}
          {model && <p>{readable(model.short_answer)}</p>}
          {model?.uncertainty && <p>{readable(model.uncertainty)}</p>}
          {fallbackReason && <p className="meta">{fallbackReason}</p>}
        </details>
        <span className="visually-hidden" role="status">{source}</span>
      </>}
    </section>
  </div>
}
