import type { ChallengeDay } from '../db/db'
import type { Challenge } from '../data/challenges'
import { keyToDate, todayKey } from './format'

export function entryId(challengeId: string, date: string): string {
  return `${challengeId}|${date}`
}

export function shiftDate(date: string, deltaDays: number): string {
  const d = keyToDate(date)
  d.setDate(d.getDate() + deltaDays)
  return todayKey(d)
}

export function entryFor(rows: ChallengeDay[], challengeId: string, date: string): ChallengeDay | undefined {
  return rows.find((r) => r.challengeId === challengeId && r.date === date)
}

export function countOn(rows: ChallengeDay[], challengeId: string, date: string): number {
  return entryFor(rows, challengeId, date)?.count ?? 0
}

export function isDoneOn(rows: ChallengeDay[], challenge: Challenge, date: string): boolean {
  return countOn(rows, challenge.id, date) >= challenge.target
}

export function doneDates(rows: ChallengeDay[], challengeId: string): string[] {
  return rows
    .filter((r) => r.challengeId === challengeId && r.done)
    .map((r) => r.date)
    .sort()
}

/** Consecutive done days counting back from today (or yesterday, if today is still open). */
export function streakOf(rows: ChallengeDay[], challengeId: string, today: string = todayKey()): number {
  const done = new Set(doneDates(rows, challengeId))
  let cursor = today
  if (!done.has(cursor)) {
    cursor = shiftDate(today, -1)
    if (!done.has(cursor)) return 0
  }
  let streak = 0
  while (done.has(cursor)) {
    streak += 1
    cursor = shiftDate(cursor, -1)
  }
  return streak
}

/** 1-based day number inside a fixed-length track, counted from the first entry. */
export function dayNumber(rows: ChallengeDay[], challengeId: string, days: number, today: string = todayKey()): number {
  const dates = rows
    .filter((r) => r.challengeId === challengeId)
    .map((r) => r.date)
    .sort()
  if (!dates.length) return 1
  const diff = Math.round((+keyToDate(today) - +keyToDate(dates[0])) / 86400000)
  return Math.min(Math.max(diff + 1, 1), days)
}

export function doneCount(rows: ChallengeDay[], challengeId: string): number {
  return doneDates(rows, challengeId).length
}

export function nextStep(challenge: Challenge): number {
  return challenge.metric === 'seconds' ? 15 : Math.max(1, Math.round(challenge.target / 10))
}

export function clampCount(challenge: Challenge, count: number): number {
  return Math.max(0, Math.min(count, challenge.target))
}
