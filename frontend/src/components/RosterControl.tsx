import type { Absence, Consequence, Dataset, Rest } from '../api'
import { localDay } from '../calendarDates'
import { date, labels, number, personNamer, restText, type Namer } from '../format'

function restLine(rest: Rest) {
  return [
    rest.shift_id,
    `Før ${restText(rest.before_hours, rest.before_known, 'fra', rest.previous_shift_id)}`,
    `Etter ${restText(rest.after_hours, rest.after_known, 'til', rest.next_shift_id)}`,
    ...(rest.collision ? ['Kjent kollisjon'] : []),
    ...(!rest.before_known || !rest.after_known ? ['Ufullstendig grunnlag for hvile'] : []),
  ].join(' · ')
}

function personReport(person: Consequence, name: Namer) {
  const before = person.rest_before.map(restLine).join('\r\n')
  const after = person.rest_after.map(restLine).join('\r\n')
  const rest = before === after
    ? ['Hvile · samme grunnlag før og etter', before || 'Ingen vakter å vise']
    : ['Hvile før', before || 'Ingen vakter å vise', '', 'Hvile etter', after || 'Ingen vakter å vise']

  return [
    name(person.employee_id),
    `Kontrollstatus · ${labels[person.control_status]}`,
    `Registrerte timer før → etter · ${number(person.hours_before)} → ${number(person.hours_after)} t`,
    `Kontrollgrunnlag for timer · ${person.hours_complete ? 'Komplett' : 'Ufullstendig, ingen bekreftet total'}`,
    `Arbeidsperiode · ${date(person.period_start)} – ${date(person.period_end)}`,
    ...person.missing.map(item => `Mangler · ${item}`),
    '',
    ...rest,
    ...person.rules.flatMap(rule => [
      '', `${rule.rule} · ${labels[rule.status]}`,
      `Regelsett · ${rule.rule_set}`,
      `Kategori · ${rule.category}`,
      rule.value, rule.explanation,
      `Kilde · ${rule.source}`,
      `Begrensning · ${rule.limitation}`,
    ]),
  ].join('\r\n')
}

function downloadReport(data: Dataset, absences: Absence[], summary: string) {
  const name = personNamer(data.employees)
  const report = [
    'VaktMatch · Kontroll av nåværende bemanning',
    'Demorapport med syntetiske data',
    '',
    `Datagrunnlag · ${data.dataset.title} (${data.dataset.id} / v${data.dataset.version})`,
    `Ukeplan · ${date(data.week_start)} – ${date(data.week_end)}`,
    `Simulert vurderingstid · ${date(data.assessment_time)}`,
    `Simulerte fravær · ${absences.length ? absences.map(absence => `${name(absence.employee_id)} på ${absence.shift_id}`).join(', ') : 'Ingen'}`,
    summary,
    '',
    data.current_controls.map(person => personReport(person, name)).join('\r\n\r\n' + '─'.repeat(40) + '\r\n\r\n'),
    '',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff', report], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `vaktmatch-bemanningskontroll-${data.dataset.id.replace(/[^a-z0-9_-]/gi, '-')}-${localDay(data.assessment_time)}.txt`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function RosterControl({ data, absences, status, busy, onRefresh }: {
  data: Dataset; absences: Absence[]; status?: 'loading' | 'error'; busy: boolean; onRefresh: () => void
}) {
  const people = data.current_controls.length
  const counts = { bestatt: 0, regelavvik: 0, uavklart: 0 }
  for (const control of data.current_controls) counts[control.control_status]++

  const summary = [
    `${people} ${people === 1 ? 'person' : 'personer'} kontrollert`,
    `${counts.regelavvik} med regelavvik`,
    `${counts.uavklart} uavklart`,
  ].join(' · ')
  const description = status === 'loading' ? 'Oppdaterer regelkontrollen …'
    : status === 'error' ? 'Regelkontrollen kunne ikke oppdateres.'
    : people ? summary : 'Ingen bemanningskontroller i dette grunnlaget.'

  return <section className="roster-control" aria-labelledby="roster-control-title">
    <div>
      <h3 id="roster-control-title">Kontroll av nåværende bemanning</h3>
      <p className="meta" aria-live="polite">{description}</p>
    </div>
    {status === 'error' && <button type="button" className="secondary" disabled={busy} onClick={onRefresh}>Oppdater regelkontroll</button>}
    {!status && people > 0 && <button type="button" className="secondary" disabled={busy}
      onClick={() => downloadReport(data, absences, summary)}>Last ned kontrollrapport (.txt)</button>}
  </section>
}
