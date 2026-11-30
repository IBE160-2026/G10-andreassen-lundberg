import type * as api from '../api'

export function Explanation({ value }: { value: api.Explanation }) {
  return <dl className="facts">{([
    ['Kort svar', value.short_answer], ['Avveining', value.tradeoff],
    ['Konsekvenser', value.consequences], ['Usikkerhet', value.uncertainty],
  ]).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
}
