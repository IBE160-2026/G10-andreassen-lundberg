import { useEffect, useId, useRef, type ReactNode } from 'react'
import type { Explanation } from '../api'

export function ExplanationFacts({ value }: { value: Explanation }) {
  return <dl className="facts">
    <div><dt>Vurdering</dt><dd>{value.tradeoff}</dd></div>
    <div><dt>Konsekvenser</dt><dd>{value.consequences}</dd></div>
    <div><dt>Datagrunnlag og usikkerhet</dt><dd>{value.uncertainty}</dd></div>
  </dl>
}

export default function ExplanationSheet({ title, label, children, onOpen, initiallyOpen = false }: {
  title: string; label?: string; children: ReactNode; onOpen?: () => void; initiallyOpen?: boolean
}) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  function show() {
    dialog.current?.showModal()
    heading.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (initiallyOpen && !dialog.current?.open) trigger.current?.click()
  }, [initiallyOpen])

  return <>
    <button type="button" ref={trigger} className="explanation-trigger" aria-haspopup="dialog" aria-label={label} onClick={() => {
      show()
      onOpen?.()
    }}>Si mer <span aria-hidden="true">↗</span></button>
    <dialog ref={dialog} className="modal-sheet explanation-sheet" aria-labelledby={id} onClose={() => trigger.current?.focus()}>
      <header><h2 id={id} ref={heading} tabIndex={-1}>{title}</h2></header>
      <div className="sheet-body explanation-sheet-body" role="region" aria-label="Forklaringstekst" tabIndex={0}>{children}</div>
      <form method="dialog" className="sheet-footer"><button className="secondary">Lukk forklaringen</button></form>
    </dialog>
  </>
}
