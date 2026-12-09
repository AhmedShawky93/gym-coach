import { db, logId, type PlanDay, type Session, type SetLog, type UserPlan } from '../db/db'
import { getTemplate } from '../data/templates'
import { todayKey } from './format'

export function weekdaysFor(n: number): number[] {
  const map: Record<number, number[]> = {
    1: [6],
    2: [6, 2],
    3: [6, 1, 3],
    4: [6, 1, 3, 5],
    5: [6, 0, 2, 4, 5],
    6: [6, 0, 1, 2, 3, 4]
  }
  return map[Math.max(1, Math.min(6, n))] || map[2]
}

export function buildPlan(templateId: string, daysPerWeek: number): UserPlan {
  const t = getTemplate(templateId)
  if (!t) throw new Error('template not found: ' + templateId)
  return {
    id: 'plan',
    templateId,
    daysPerWeek,
    weekdays: weekdaysFor(daysPerWeek),
    days: t.days.map((d) => ({ id: d.id, name: d.name, exercises: d.exercises.map((e) => ({ ...e })) })),
    createdAt: Date.now()
  }
}

export interface TodayPlan {
  kind: 'workout' | 'rest'
  day?: PlanDay
  index: number
  weekday: number
  nextDay?: PlanDay
  nextWeekday?: number
}

export function planForDate(plan: UserPlan | null, date: Date = new Date()): TodayPlan {
  const weekday = date.getDay()
  if (!plan) return { kind: 'rest', index: -1, weekday }
  const idx = plan.weekdays.indexOf(weekday)
  if (idx >= 0) {
    return { kind: 'workout', day: plan.days[idx % plan.days.length], index: idx, weekday }
  }
  for (let step = 1; step <= 7; step++) {
    const wd = (weekday + step) % 7
    const i = plan.weekdays.indexOf(wd)
    if (i >= 0) {
      return { kind: 'rest', index: -1, weekday, nextDay: plan.days[i % plan.days.length], nextWeekday: wd }
    }
  }
  return { kind: 'rest', index: -1, weekday }
}

export async function startSession(dayName: string): Promise<number> {
  const session: Session = {
    date: todayKey(),
    dayName,
    startedAt: Date.now(),
    finishedAt: null,
    status: 'active'
  }
  return db.sessions.add(session)
}

export async function activeSession(): Promise<Session | undefined> {
  const all = await db.sessions.where('status').equals('active').toArray()
  return all.sort((a, b) => b.startedAt - a.startedAt)[0]
}

export interface LastPerformance {
  weight: number
  reps: number
  date: string
}

/** Last completed numbers for an exercise, excluding the given session. */
export async function lastPerformance(exerciseId: string, excludeSessionId?: number): Promise<LastPerformance | null> {
  const logs = await db.setLogs.where('exerciseId').equals(exerciseId).toArray()
  const done = logs.filter((l) => l.done && l.sessionId !== excludeSessionId)
  if (done.length === 0) return null
  const sessions = await db.sessions.bulkGet([...new Set(done.map((l) => l.sessionId))])
  const bySession = new Map<number, { date: string; startedAt: number }>()
  sessions.forEach((s) => {
    if (s && s.id != null) bySession.set(s.id, { date: s.date, startedAt: s.startedAt })
  })
  const sorted = done
    .filter((l) => bySession.has(l.sessionId))
    .sort((a, b) => (bySession.get(b.sessionId)!.startedAt - bySession.get(a.sessionId)!.startedAt) || (a.setIndex - b.setIndex))
  if (sorted.length === 0) return null
  const latestSession = sorted[0].sessionId
  const same = sorted.filter((l) => l.sessionId === latestSession).sort((a, b) => a.setIndex - b.setIndex)
  const best = same.reduce((acc, l) => (l.weight > acc.weight ? l : acc), same[0])
  return { weight: best.weight, reps: best.reps, date: bySession.get(latestSession)!.date }
}

export async function allSetsForExercise(exerciseId: string): Promise<{ sessionId: number; logs: SetLog[] }[]> {
  const logs = await db.setLogs.where('exerciseId').equals(exerciseId).toArray()
  const done = logs.filter((l) => l.done)
  const groups = new Map<number, SetLog[]>()
  done.forEach((l) => {
    const arr = groups.get(l.sessionId) || []
    arr.push(l)
    groups.set(l.sessionId, arr)
  })
  return [...groups.entries()].map(([sessionId, arr]) => ({
    sessionId,
    logs: arr.sort((a, b) => a.setIndex - b.setIndex)
  }))
}

export async function createSessionLogs(
  sessionId: number,
  day: PlanDay,
  prefill: Map<string, LastPerformance | null>
): Promise<void> {
  const rows: SetLog[] = []
  day.exercises.forEach((e) => {
    const last = prefill.get(e.exerciseId)
    for (let i = 0; i < e.sets; i++) {
      rows.push({
        id: logId(sessionId, e.exerciseId, i),
        sessionId,
        exerciseId: e.exerciseId,
        setIndex: i,
        weight: last ? last.weight : 0,
        reps: last ? last.reps : 0,
        done: false,
        ts: Date.now()
      })
    }
  })
  await db.setLogs.bulkPut(rows)
}
