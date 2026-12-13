import { useRef, useState } from 'react'

interface Option {
  value: string
  label: string
  detail?: string
}

interface Props {
  id: string
  label: string
  prompt: string
  searchLabel: string
  options: Option[]
  value: string
  disabled: boolean
  invalid?: boolean
  describedBy?: string
  onChange: (value: string) => void
}

export function ChoiceDialog({ id, label, prompt, searchLabel, options, value, disabled, invalid, describedBy, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const selected = options.find(option => option.value === value)
  const terms = query.trim().toLocaleLowerCase('nb-NO').split(/\s+/).filter(Boolean)
  const matches = options.filter(option => {
    const text = [option.label, option.value, option.detail].join(' ').toLocaleLowerCase('nb-NO')
    return terms.every(term => text.includes(term))
  })
  const dialogId = `${id}-choices`

  function choose(next: string) {
    dialog.current?.close()
    onChange(next)
  }

  return <div className="choice-picker">
    <span id={`${id}-label`} className="choice-label">{label}</span>
    <button id={id} type="button" className="secondary choice-trigger" disabled={disabled}
      aria-labelledby={`${id}-label ${id}-value`} aria-describedby={describedBy} aria-invalid={invalid}
      aria-haspopup="dialog" aria-controls={dialogId} {...{ command: 'show-modal', commandfor: dialogId }}
      onClick={event => {
        setQuery('')
        if (!('commandForElement' in event.currentTarget)) dialog.current?.showModal()
      }}>
      <span id={`${id}-value`}>{selected?.label ?? prompt}</span>
      <span className="choice-indicator" aria-hidden="true" />
    </button>
    <dialog ref={dialog} id={dialogId} className="modal-sheet choice-dialog" aria-labelledby={`${dialogId}-title`}>
      <header>
        <h2 id={`${dialogId}-title`}>{prompt}</h2>
        <label htmlFor={`${id}-search`}>{searchLabel}</label>
        <input id={`${id}-search`} type="text" role="searchbox" inputMode="search" autoComplete="off"
          value={query} onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
            event.preventDefault()
            if (matches.length === 1) choose(matches[0].value)
          }} />
      </header>
      <div className="sheet-body">
        <p role="status" className="meta">{matches.length ? `${matches.length} treff` : 'Ingen treff.'}</p>
        <ul className="choice-list">
          {matches.map(option => <li key={option.value}>
            <button type="button" className="secondary choice-option" aria-current={option.value === value || undefined}
              onClick={() => choose(option.value)}>
              <span>{option.label}{option.detail && <small>{option.detail}</small>}</span>
              {option.value === value && <span className="choice-current">Valgt</span>}
            </button>
          </li>)}
        </ul>
      </div>
      <div className="sheet-footer choice-footer">
        {selected && <button type="button" className="secondary" onClick={() => choose('')}>Fjern valget</button>}
        <button type="button" className="secondary" {...{ command: 'close', commandfor: dialogId }}
          onClick={event => { if (!('commandForElement' in event.currentTarget)) dialog.current?.close() }}>Lukk</button>
      </div>
    </dialog>
  </div>
}
