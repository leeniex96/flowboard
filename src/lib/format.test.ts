import { describe, expect, it, vi } from 'vitest'
import { formatCreated, formatShortDate } from './format'

describe('formatShortDate', () => {
  it('formats an ISO date as "Mon D"', () => {
    expect(formatShortDate('2026-06-14')).toBe('Jun 14')
    expect(formatShortDate('2026-01-01')).toBe('Jan 1')
  })

  it('never shifts the day with the viewer\'s timezone (regression: UTC parsing showed the previous day)', () => {
    for (const tz of ['Pacific/Auckland', 'America/Los_Angeles', 'UTC']) {
      vi.stubEnv('TZ', tz)
      expect(formatShortDate('2026-03-01')).toBe('Mar 1')
    }
  })

  it('passes through anything that is not a date', () => {
    expect(formatShortDate('')).toBe('')
    expect(formatShortDate('soon')).toBe('soon')
  })
})

describe('formatCreated', () => {
  it('prefixes "Created" and includes the year', () => {
    expect(formatCreated('2026-05-07T12:00:00Z')).toBe('Created May 7, 2026')
  })
})
