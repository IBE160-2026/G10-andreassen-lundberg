/**
 * Status ved knappen som startet en handling. Skjermlesere får samme melding
 * fra statusfeltet øverst på siden, så denne er skjult for dem for å unngå
 * dobbel opplesing.
 */
export function InlineStatus({ value }: { value: { text: string; error: boolean } | null }) {
  if (!value?.text) return null
  return <p className={`inline-status${value.error ? ' inline-error' : ''}`} aria-hidden="true">{value.text}</p>
}
