import { describe, expect, it } from 'vitest'
import { clampCount, countOn, dayNumber, entryId, nextStep, shiftDate, streakOf } from './challenges'
import { CHALLENGES, getChallenge, targetText } from '../data/challenges'
import type { ChallengeDay } from '../db/db'

const row = (challengeId: string, date: string, count: number, done: boolean): ChallengeDay => ({
  id: entryId(challengeId, date),
  challengeId,
  date,
  count,
  done,
  ts: 0
})

describe('challenge progress', () => {
  it('counts the day and reads it back', () => {
    const rows = [row('lunge-100', '2026-12-30', 40, false)]
    expect(countOn(rows, 'lunge-100', '2026-12-30')).toBe(40)
    expect(countOn(rows, 'lunge-100', '2026-12-29')).toBe(0)
  })

  it('streaks through consecutive done days', () => {
    const rows = [
      row('lunge-100', '2026-12-30', 100, true),
      row('lunge-100', '2026-12-29', 100, true),
      row('lunge-100', '2026-12-28', 100, true),
      row('lunge-100', '2026-12-26', 100, true)
    ]
    expect(streakOf(rows, 'lunge-100', '2026-12-30')).toBe(3)
  })

  it('keeps the streak alive when today is still open', () => {
    const rows = [row('lunge-100', '2026-12-29', 100, true), row('lunge-100', '2026-12-28', 100, true)]
    expect(streakOf(rows, 'lunge-100', '2026-12-30')).toBe(2)
    expect(streakOf(rows, 'lunge-100', '2026-12-31')).toBe(0)
  })

  it('ignores unfinished days and other challenges', () => {
    const rows = [row('lunge-100', '2026-12-30', 60, false), row('glute-bridge-50', '2026-12-30', 50, true)]
    expect(streakOf(rows, 'lunge-100', '2026-12-30')).toBe(0)
    expect(streakOf(rows, 'glute-bridge-50', '2026-12-30')).toBe(1)
  })

  it('numbers days from the first entry and stops at the track length', () => {
    const rows = [row('lunge-100', '2026-12-01', 100, true)]
    expect(dayNumber(rows, 'lunge-100', 30, '2026-12-01')).toBe(1)
    expect(dayNumber(rows, 'lunge-100', 30, '2026-12-11')).toBe(11)
    expect(dayNumber(rows, 'lunge-100', 30, '2027-03-01')).toBe(30)
    expect(dayNumber([], 'lunge-100', 30, '2026-12-11')).toBe(1)
  })

  it('shifts dates across month ends', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('challenge data', () => {
  it('has unique ids and a positive target', () => {
    const ids = CHALLENGES.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    CHALLENGES.forEach((c) => expect(c.target).toBeGreaterThan(0))
  })

  it('steps by ten percent for reps and fifteen seconds for holds', () => {
    const lunge = getChallenge('lunge-100')!
    const hang = getChallenge('dead-hang-60')!
    expect(nextStep(lunge)).toBe(10)
    expect(nextStep(hang)).toBe(15)
    expect(clampCount(lunge, 130)).toBe(100)
    expect(clampCount(lunge, -5)).toBe(0)
    expect(targetText(hang)).toBe('60 ثانية في اليوم')
  })
})
