import Dexie, { type Table } from 'dexie'
import type { Level } from '../data/types'

export interface Profile {
  id: string
  daysPerWeek: number
  level: Level
  heightCm: number
  weightKg: number
  createdAt: number
}

export interface WeightEntry {
  date: string
  kg: number
}

export interface Settings {
  id: string
  theme: 'dark' | 'light'
  restAccessory: number
  restCompound: number
  beep: boolean
  lastBackupAt: number | null
  reminderDays: number
}

export interface PlanExercise {
  exerciseId: string
  sets: number
  repMin: number
  repMax: number
}

export interface PlanDay {
  id: string
  name: string
  exercises: PlanExercise[]
}

export interface UserPlan {
  id: string
  templateId: string
  daysPerWeek: number
  weekdays: number[]
  days: PlanDay[]
  createdAt: number
}

export interface Session {
  id?: number
  date: string
  dayName: string
  startedAt: number
  finishedAt: number | null
  status: 'active' | 'done'
}

export interface SetLog {
  id: string
  sessionId: number
  exerciseId: string
  setIndex: number
  weight: number
  reps: number
  done: boolean
  ts: number
}

export interface ChallengeDay {
  id: string
  challengeId: string
  date: string
  count: number
  done: boolean
  ts: number
}

export class GymDB extends Dexie {
  profile!: Table<Profile, string>
  weights!: Table<WeightEntry, string>
  settings!: Table<Settings, string>
  plans!: Table<UserPlan, string>
  sessions!: Table<Session, number>
  setLogs!: Table<SetLog, string>
  challengeDays!: Table<ChallengeDay, string>

  constructor() {
    super('gym-coach')
    this.version(1).stores({
      profile: 'id',
      weights: 'date',
      settings: 'id',
      plans: 'id',
      sessions: '++id, status, date',
      setLogs: 'id, sessionId, exerciseId, [sessionId+exerciseId]'
    })
    this.version(2).stores({
      challengeDays: 'id, challengeId, date, [challengeId+date]'
    })
  }
}

export const db = new GymDB()

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  theme: 'dark',
  restAccessory: 90,
  restCompound: 150,
  beep: true,
  lastBackupAt: null,
  reminderDays: 14
}

export async function ensureSettings(): Promise<Settings> {
  const existing = await db.settings.get('app')
  if (existing) return existing
  await db.settings.put(DEFAULT_SETTINGS)
  return DEFAULT_SETTINGS
}

export function logId(sessionId: number, exerciseId: string, setIndex: number): string {
  return `${sessionId}|${exerciseId}|${setIndex}`
}
