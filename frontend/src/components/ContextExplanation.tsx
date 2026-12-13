import { useState, type ReactNode } from 'react'
import type { ContextExplanationResponse } from '../api'
import ExplanationSheet, { ExplanationFacts } from './ExplanationSheet'

interface Props {
  title: string
  summary: ReactNode
  request: () => Promise<ContextExplanationResponse>
  label?: string
  initiallyOpen?: boolean
}

export function ContextExplanation({ title, summary, request, label, initiallyOpen }: Props) {
  const [response, setResponse] = useState<ContextExplanationResponse | null>(null)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function load() {
    if (pending) return
    setPending(true)
    setFailed(false)
    try { setResponse(await request()) }
    catch { setFailed(true) }
    finally { setPending(false) }
  }

  return <section className="inset context-explanation" aria-label={title}>
    <h3>{title}</h3>
    <p>{summary}</p>
    <ExplanationSheet title={title} label={label} initiallyOpen={initiallyOpen}
      onOpen={() => { if (!response && !failed) void load() }}>
      {pending && <p role="status">Henter forklaringen …</p>}
      {response && <>
        <p className="sheet-lead">{response.explanation.short_answer}</p>
        <ExplanationFacts value={response.explanation} />
        <p className="meta">{response.source}. {response.message}</p>
      </>}
      {failed && <p role="alert">Kunne ikke hente utdypingen. Den korte forklaringen vises fortsatt på kortet.</p>}
      {(failed || response?.mode === 'fallback') && <button type="button" className="secondary" disabled={pending}
        onClick={() => void load()}>Prøv forklaring igjen</button>}
    </ExplanationSheet>
  </section>
}
