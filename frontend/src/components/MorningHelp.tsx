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

function nextStep(candidateName: string | undefined, response: MorningResponse) {
  if (!candidateName) return 'Vurder omfordeling i fullversjonen på PC.'
  if (response === 'accepted') return 'Oppdater vaktplanen når avtalen er bekreftet.'
  if (response === 'waiting') return 'Registrer svaret fra kandidaten.'
  return 'Bekreft hele vakta med kandidaten.'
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

type ChartRow = { label: string; value: number; display: string }

function MorningChart({ title, maximum, rows, scale }: {
  title: string; maximum: number; rows: ChartRow[]; scale?: string
}) {
  return <figure className="morning-chart" aria-label={title}>
    <figcaption>{title}{scale && <span className="meta">{scale}</span>}</figcaption>
    <dl>{rows.map(row => <div className="morning-chart-row" key={row.label}>
      <dt>{row.label}</dt>
      <dd>{row.display}<span className="morning-chart-track" aria-hidden="true">
        <span className="morning-chart-fill" style={{ inlineSize: `${Math.min(row.value / maximum, 1) * 100}%` }} />
      </span></dd>
    </div>)}</dl>
  </figure>
}

export function MorningHelp({ input, result, candidate, response, hasDeclines, name, onExpired }: MorningHelpProps) {
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)
  const [explanation, setExplanation] = useState<api.ExplanationResponse | null>()
  const alternativeId = candidate?.id
  const candidateName = candidate && name(candidate.candidate_id)
  const hours = candidate?.consequences.find(person => person.employee_id === candidate.candidate_id)
  const coverage = result.coverage.find(item => item.shift_id === input.target_shift_id)
  const proposed = candidate?.plan.find(item => item.shift_id === input.target_shift_id)?.after.length
  const beforeHours = hours?.hours_before
  const afterHours = hours?.hours_after
  const hourRows = hours?.hours_complete && beforeHours != null && afterHours != null ? [
    { label: 'Nå', value: Number(beforeHours), display: `${number(beforeHours)} t` },
    { label: 'Forslag', value: Number(afterHours), display: `${number(afterHours)} t` },
  ] : []
  const hoursMaximum = Math.max(40, ...hourRows.map(row => row.value))
  const staffingRows = coverage ? [
    { label: 'Nå', value: coverage.assigned.length, display: `${coverage.assigned.length} av ${coverage.required}` },
  ] : []
  if (coverage && proposed !== undefined) {
    staffingRows.push({ label: 'Forslag', value: proposed, display: `${proposed} av ${coverage.required}` })
  }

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

  const outcome = candidateName ? 'Forslaget dekker vakta.'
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
        {(staffingRows.length > 0 || hourRows.length > 0) && <div className="morning-charts">
          {coverage && <MorningChart title="Bemanning" maximum={coverage.required} rows={staffingRows} />}
          {hourRows.length > 0 && <MorningChart title="Ukestimer" maximum={hoursMaximum} rows={hourRows}
            scale={`0–${number(hoursMaximum)} t`} />}
        </div>}
        <p className="morning-help-summary"><strong>{outcome}</strong> {nextStep(candidateName, response)}</p>
        {reasons && <p className="meta morning-help-finding">Avvik eller mangler i {reasons}.</p>}
        <details className="morning-help-details">
          <summary>Mer om vurderingen <span className="meta" aria-hidden="true">{source}</span></summary>
          <p>Ved direkte søk sjekker VaktMatch kompetanse, tilgjengelighet for hele vakta, overlapp,
            hviletid og uketimer i demoplanen.</p>
          {model && <p>{readable(model.short_answer)}</p>}
          {model?.uncertainty && <p>{readable(model.uncertainty)}</p>}
          {fallbackReason && <p className="meta">{fallbackReason}</p>}
        </details>
        <span className="visually-hidden" role="status">{source}</span>
      </>}
    </section>
  </div>
}
