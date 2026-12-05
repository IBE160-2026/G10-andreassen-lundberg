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
  if (!candidateName) return 'Avklar hvordan vakta skal dekkes. I fullversjonen på PC kan du undersøke omfordeling.'
  if (response === 'accepted') return 'Svaret er registrert i demoen. Oppdater den faktiske vaktplanen når avtalen er bekreftet.'
  if (response === 'waiting') return 'Registrer svaret. Ved nei viser VaktMatch neste mulige forslag hvis det finnes.'
  return `Spør om ${candidateName} kan ta hele vakta. Regn den som dekket først når du har en bekreftet avtale.`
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

  const fallback = candidateName ? `${candidateName} oppfyller kontrollene i demoen for denne vakta.`
    : result.search_status !== 'fullfort' ? 'Søket ga ingen ferdig vurdering av denne vakta.'
    : hasDeclines ? 'Alle de direkte forslagene i denne vurderingen er avslått.'
    : 'Søket fant ingen bekreftet direkte erstatter for denne vakta.'
  const readable = (text: string) => text.replaceAll(input.target_shift_id, 'denne vakta').replace(/\b[A-Z]\d{2}\b/g, name)
  const model = explanation?.mode === 'ki' ? explanation.explanation : null
  const reasons = !candidate && !hasDeclines && result.search_status === 'fullfort' ? blockedTopics(result.alternatives) : ''
  const source = requested && alternativeId && explanation === undefined ? 'Henter KI-forklaring …'
    : model ? 'KI-forklaring med regelresultatet som grunnlag' : 'Regelbasert forklaring'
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
        <h3>Hva appen sjekker</h3>
        <p>VaktMatch ser etter en som kan ta hele vakta. Den sjekker kompetanse, tilgjengelighet, overlapp med andre vakter, hviletid og samlet arbeidstid.</p>
        <p>{model ? readable(model.short_answer) : fallback}</p>
        {reasons && <p>Kontrollen fant blant annet avvik eller manglende opplysninger om {reasons}.</p>}
        {hours?.hours_complete && <p>Med denne vakta går {candidateName} fra {number(hours.hours_before)} til {number(hours.hours_after)} registrerte timer denne uka.</p>}
        <h3>Hva du bør gjøre</h3>
        <p>{nextStep(candidateName, response)}</p>
        <p>Vurderingen bygger på opplysningene i demoplanen.</p>
        {model?.uncertainty && <p>{readable(model.uncertainty)}</p>}
        <p className="meta" role="status">{source}{fallbackReason && ` · ${fallbackReason}`}</p>
      </>}
    </section>
  </div>
}
