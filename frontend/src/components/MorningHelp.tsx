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

export function MorningHelp({ input, result, candidate, response, hasDeclines, name, onExpired }: MorningHelpProps) {
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)
  const [explanation, setExplanation] = useState<api.ExplanationResponse | null>()
  const alternativeId = candidate?.id
  const candidateName = candidate && name(candidate.candidate_id)
  const hours = candidate?.consequences.find(person => person.employee_id === candidate.candidate_id)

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

  const outcome = candidateName ? 'Består'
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
        <dl className="morning-help-summary">
          <div>
            <dt>{result.search_status === 'fullfort' ? 'Sjekket' : 'Søket'}</dt>
            <dd>{result.search_status === 'fullfort'
              ? 'Kompetanse, tilgjengelighet og timer.'
              : 'Søket gjelder direkte erstatning.'}</dd>
          </div>
          <div>
            <dt>Resultat</dt>
            <dd>{outcome}
              {hours?.hours_complete && <span className="meta"> · {number(hours.hours_before)} → {number(hours.hours_after)} t denne uka</span>}
              {reasons && <span className="meta morning-help-finding">Avvik eller mangler i {reasons}.</span>}
            </dd>
          </div>
          <div>
            <dt>Neste steg</dt>
            <dd>{nextStep(candidateName, response)}</dd>
          </div>
        </dl>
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
