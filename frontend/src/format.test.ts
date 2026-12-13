import { expect, test } from 'vitest'
import { personNamer } from './format'

test('personNamer viser navn med ID, men ikke dobbelt for eksempelnavn', () => {
  const name = personNamer([{ id: 'A02', name: 'Jonas Eikrem' }, { id: 'A03', name: 'A03 · eksempelperson' }])
  expect(name('A02')).toBe('Jonas Eikrem (A02)')
  expect(name('A03')).toBe('A03')
  expect(name('V09')).toBe('V09')
  expect(personNamer(undefined)('A01')).toBe('A01')
})
