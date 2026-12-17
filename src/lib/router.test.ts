import { describe, expect, it } from 'vitest'
import { parseRoute, routeToHash, sameOverlay } from './router'

describe('router', () => {
  it('parses each tab', () => {
    expect(parseRoute('#/home')).toEqual({ tab: 'home', overlay: null })
    expect(parseRoute('#/progress')).toEqual({ tab: 'progress', overlay: null })
    expect(parseRoute('#/settings')).toEqual({ tab: 'settings', overlay: null })
  })

  it('parses an exercise over its tab', () => {
    expect(parseRoute('#/plan/exercise/Barbell_Squat')).toEqual({
      tab: 'plan',
      overlay: { kind: 'exercise', id: 'Barbell_Squat' }
    })
  })

  it('parses a workout session', () => {
    expect(parseRoute('#/home/workout/12')).toEqual({
      tab: 'home',
      overlay: { kind: 'workout', sessionId: 12 }
    })
  })

  it('rejects unknown or empty routes', () => {
    expect(parseRoute('')).toBeNull()
    expect(parseRoute('#/')).toBeNull()
    expect(parseRoute('#/nope')).toBeNull()
    expect(parseRoute('#/plan/workout/abc')).toEqual({ tab: 'plan', overlay: null })
  })

  it('round-trips', () => {
    const routes = [
      { tab: 'home', overlay: null },
      { tab: 'library', overlay: { kind: 'exercise' as const, id: 'Chin-Up' } },
      { tab: 'plan', overlay: { kind: 'workout' as const, sessionId: 7 } }
    ]
    for (const route of routes) {
      expect(parseRoute(routeToHash(route as never))).toEqual(route)
    }
  })

  it('compares overlays by value', () => {
    expect(sameOverlay(null, null)).toBe(true)
    expect(sameOverlay({ kind: 'exercise', id: 'a' }, { kind: 'exercise', id: 'a' })).toBe(true)
    expect(sameOverlay({ kind: 'exercise', id: 'a' }, { kind: 'exercise', id: 'b' })).toBe(false)
    expect(sameOverlay(null, { kind: 'exercise', id: 'a' })).toBe(false)
  })
})
