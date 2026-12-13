import type * as api from './api'

export const labels: Record<string, string> = {
  bestatt: 'Oppfyller scenarioreglene', regelavvik: 'Regelavvik', uavklart: 'Uavklart',
  ikke_vurdert: 'Ikke vurdert', direkte: 'Direkte erstatter', flytting: 'Én flytting', delvis: 'Delvis dekning',
  fullfort: 'Fullført', avbrutt: 'Avbrutt – ufullstendige resultater', utenfor_omfang: 'Ikke kjørt – utenfor omfang',
}
export const date = (value: string) => new Intl.DateTimeFormat('nb-NO', {
  timeZone: 'Europe/Oslo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
}).format(new Date(value))
export const number = (value: api.DecimalValue | null) =>
  value === null ? 'Uavklart' : new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 2 }).format(Number(value))
export function restText(hours: api.DecimalValue | null, known: boolean, relation: string, shift: string | null) {
  if (hours === null) return known ? 'ingen nabovakt i komplett grunnlag' : 'uavklart nabogrunnlag'
  return `${number(hours)} t ${relation} ${shift}`
}
export const money = (value: api.DecimalValue | null) => value === null ? 'Uavklart anslag' : `${number(value)} kr`
export const rate = (value: api.DecimalValue | null) => value === null ? 'Uavklart' : `${String(value).replace('.', ',')} kr`
export const signedMoney = (value: api.DecimalValue | null) =>
  `${value !== null && Number(value) > 0 ? '+' : ''}${money(value)}`
export const period = (shift: api.Interval) => `${date(shift.start)} – ${date(shift.end)}`
export const planSummary = (alternative: api.Alternative) => alternative.plan
  .map(item => `${item.shift_id}: ${item.before.join(', ') || 'Udekket'} → ${item.after.join(', ') || 'Udekket'}`).join('; ')
/** Viser «Navn (ID)». Navn som allerede begynner med ID-en (syntetiske eksempelpersoner), vises som ID. */
export type Namer = (id: string) => string
export function personNamer(people: { id: string; name: string }[] | undefined): Namer {
  return id => {
    const name = people?.find(person => person.id === id)?.name
    return !name || name.startsWith(id) ? id : `${name} (${id})`
  }
}
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Handlingen feilet. Prøv igjen.'

/** Første framtidige, ikke-fraværende vakt i demouka for den ansatte, eller tom streng. */
export function nextShift(data: api.Dataset, employee: string): string {
  const assigned = new Set(data.assignments.filter(a => a.employee_id === employee && !a.absent).map(a => a.shift_id))
  return data.shifts.filter(s => assigned.has(s.id) && new Date(s.start) >= new Date(data.week_start) &&
    new Date(s.start) > new Date(data.assessment_time) && new Date(s.start) < new Date(data.week_end))
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))[0]?.id || ''
}
