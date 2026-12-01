import { expect, test } from 'vitest'
import { daysBetween, lastCoveredDay, localDay } from './calendarDates'

test('kalenderdager beholder firesifret ISO-år også før år 1000', () => {
  expect(localDay('0999-12-31T12:00:00Z')).toBe('0999-12-31')
  expect(lastCoveredDay('0001-01-02T12:00:00Z')).toBe('0001-01-02')
  expect(daysBetween('0999-12-31', '1000-01-01')).toEqual(['0999-12-31', '1000-01-01'])
})
