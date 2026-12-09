import { describe, it, expect } from 'vitest'
import { bmi, bmiLabel, healthyWeightRange } from './bmi'
import { estimate1RM, roundToStep, suggestNext, volumeOf } from './progression'
import { recommendTemplate, TEMPLATES } from '../data/templates'
import { makeBackup, validateBackup } from './transfer'
import { planForDate, weekdaysFor, buildPlan } from './plan'
import { EXERCISES } from '../data'

describe('bmi', () => {
  it('computes and rounds to one decimal', () => {
    expect(bmi(100, 200)).toBe(25)
    expect(bmi(80, 180)).toBe(24.7)
    expect(bmi(0, 180)).toBe(0)
  })
  it('labels the ranges', () => {
    expect(bmiLabel(17).label).toContain('نقص')
    expect(bmiLabel(22).label).toContain('طبيعي')
    expect(bmiLabel(27).label).toContain('زيادة')
    expect(bmiLabel(33).tone).toBe('obese')
    expect(bmiLabel(41).label).toContain('مفرطة')
  })
  it('gives a healthy weight range around the height', () => {
    const r = healthyWeightRange(180)
    expect(r.min).toBeGreaterThan(55)
    expect(r.max).toBeLessThan(85)
    expect(r.min).toBeLessThan(r.max)
  })
})

describe('progression', () => {
  it('adds weight when every set hit the top of the range', () => {
    const s = suggestNext([{ weight: 60, reps: 12 }, { weight: 60, reps: 12 }], 8, 12)
    expect(s.kind).toBe('increase')
    expect(s.weight).toBe(62.5)
  })
  it('adds a smaller jump for isolation lifts', () => {
    const s = suggestNext([{ weight: 10, reps: 15 }], 12, 15, true)
    expect(s.weight).toBe(11.25)
  })
  it('repeats the weight when a set missed the bottom of the range', () => {
    const s = suggestNext([{ weight: 80, reps: 6 }, { weight: 80, reps: 10 }], 8, 12)
    expect(s.kind).toBe('low')
    expect(s.weight).toBe(80)
  })
  it('repeats the weight when inside the range', () => {
    const s = suggestNext([{ weight: 50, reps: 9 }], 8, 12)
    expect(s.kind).toBe('repeat')
    expect(s.weight).toBe(50)
  })
  it('handles a first session with no history', () => {
    expect(suggestNext([], 8, 12).kind).toBe('first')
  })
  it('estimates 1RM and volume', () => {
    expect(estimate1RM(100, 1)).toBe(100)
    expect(estimate1RM(100, 10)).toBe(133.3)
    expect(estimate1RM(0, 10)).toBe(0)
    expect(volumeOf([{ weight: 50, reps: 10 }, { weight: 50, reps: 8 }])).toBe(900)
    expect(roundToStep(61.1)).toBe(61.25)
  })
})

describe('template recommendation', () => {
  it('recommends full body for two days and explains why', () => {
    const r = recommendTemplate(2)
    expect(r.templateId).toBe('full-body')
    expect(r.reason.length).toBeGreaterThan(20)
  })
  it('only recommends ppl from three days up', () => {
    expect(recommendTemplate(1).templateId).toBe('full-body')
    expect(recommendTemplate(3).templateId).toBe('ppl')
    expect(recommendTemplate(4).templateId).toBe('upper-lower')
    expect(recommendTemplate(6).templateId).toBe('ppl')
  })
  it('clamps odd inputs', () => {
    expect(recommendTemplate(0).daysPerWeek).toBe(1)
    expect(recommendTemplate(99).daysPerWeek).toBe(6)
  })
})

describe('templates', () => {
  it('only reference exercises that exist in the library', () => {
    const ids = new Set(EXERCISES.map((e) => e.id))
    TEMPLATES.forEach((t) =>
      t.days.forEach((d) =>
        d.exercises.forEach((e) => expect(ids.has(e.exerciseId), `${t.id}/${d.id}/${e.exerciseId}`).toBe(true))
      )
    )
  })
  it('has valid rep ranges and sets', () => {
    TEMPLATES.forEach((t) =>
      t.days.forEach((d) =>
        d.exercises.forEach((e) => {
          expect(e.sets).toBeGreaterThan(0)
          expect(e.repMax).toBeGreaterThanOrEqual(e.repMin)
        })
      )
    )
  })
})

describe('plan scheduling', () => {
  it('maps days per week to weekdays', () => {
    expect(weekdaysFor(2)).toHaveLength(2)
    expect(weekdaysFor(6)).toHaveLength(6)
    expect(new Set(weekdaysFor(3)).size).toBe(3)
  })
  it('returns the workout for a scheduled day and rest otherwise', () => {
    const plan = buildPlan('full-body', 2)
    const scheduled = new Date(2026, 11, 12) // Saturday
    expect(planForDate(plan, scheduled).kind).toBe('workout')
    const rest = new Date(2026, 11, 14) // Monday
    const t = planForDate(plan, rest)
    expect(t.kind).toBe('rest')
    expect(t.nextDay).toBeTruthy()
  })
})

describe('backup validation', () => {
  const good = makeBackup({
    profile: null,
    weights: [{ date: '2026-12-09', kg: 95 }],
    settings: null,
    plan: null,
    sessions: [{ id: 1, date: '2026-12-09', dayName: 'أ', startedAt: 1, finishedAt: 2, status: 'done' }],
    setLogs: [{ id: '1|Squat|0', sessionId: 1, exerciseId: 'Squat', setIndex: 0, weight: 60, reps: 8, done: true, ts: 1 }]
  })

  it('accepts a well formed file', () => {
    const r = validateBackup(JSON.parse(JSON.stringify(good)))
    expect(r.ok).toBe(true)
    expect(r.data?.weights).toHaveLength(1)
    expect(r.summary).toContain('1')
  })
  it('rejects broken json and wrong apps', () => {
    expect(validateBackup('{oops').ok).toBe(false)
    expect(validateBackup({ app: 'other' }).ok).toBe(false)
  })
  it('rejects bad rows', () => {
    const bad = { ...good, weights: [{ date: 5, kg: 'x' }] }
    const r = validateBackup(bad)
    expect(r.ok).toBe(false)
    expect(r.errors.length).toBeGreaterThan(0)
  })
})
