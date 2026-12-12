import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { Consequence } from '../api'
import { Consequences } from './Consequences'

const person: Consequence = {
  employee_id: 'A02', hours_before: '24', hours_after: '32', hours_complete: true, rest_before: [], rest_after: [],
  missing: [], control_status: 'bestatt', period_start: '2026-10-12T00:00:00+02:00', period_end: '2026-10-19T00:00:00+02:00',
  rules: [
    { rule: 'R1', rule_set: 'Scenarioregelsett R1–R5 · demoscenario fravær', category: 'Intern scenarioregel', status: 'bestatt',
      value: 'K1', explanation: 'Har K1.', source: 'docs/demoscenario-fravaer.md', limitation: 'Intern kompetansekode.' },
    { rule: 'R4', rule_set: 'Scenarioregelsett R1–R5 · demoscenario fravær', category: 'Forenklet scenarioregel med lovutgangspunkt i arbeidsmiljøloven § 10-8',
      status: 'bestatt', value: '16 t', explanation: 'Minst 11 timer.', source: 'docs/demoscenario-fravaer.md', limitation: 'Forenklet.' },
  ],
}

test('SCRUM-24: regelsettets navn og kategori per regel vises', () => {
  render(<Consequences items={[person]} />)
  expect(screen.getByRole('heading', { name: 'Scenarioregelsett R1–R5 · demoscenario fravær' })).toBeTruthy()
  expect(screen.getByText('Kategori: Intern scenarioregel')).toBeTruthy()
  expect(screen.getByText('Kategori: Forenklet scenarioregel med lovutgangspunkt i arbeidsmiljøloven § 10-8')).toBeTruthy()
})
