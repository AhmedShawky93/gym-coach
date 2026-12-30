import type { Profile, Settings, UserPlan, Session, SetLog, WeightEntry, ChallengeDay } from '../db/db'

export const BACKUP_APP = 'gym-coach'
export const BACKUP_VERSION = 2

export interface BackupPayload {
  app: typeof BACKUP_APP
  version: number
  exportedAt: string
  profile: Profile | null
  weights: WeightEntry[]
  settings: Settings | null
  plan: UserPlan | null
  sessions: Session[]
  setLogs: SetLog[]
  challengeDays?: ChallengeDay[]
}

export interface ValidationResult {
  ok: boolean
  errors: string[]
  data?: BackupPayload
  summary?: string
}

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

export function validateBackup(raw: unknown): ValidationResult {
  const errors: string[] = []
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      return { ok: false, errors: ['الملف مش JSON صالح.'] }
    }
  }
  if (!isObj(raw)) return { ok: false, errors: ['الملف لازم يكون كائن JSON.'] }
  if (raw.app !== BACKUP_APP) errors.push('الملف مش نسخة احتياطية من التطبيق ده.')
  if (typeof raw.version !== 'number') errors.push('رقم إصدار النسخة ناقص.')
  const weights = Array.isArray(raw.weights) ? raw.weights : []
  const sessions = Array.isArray(raw.sessions) ? raw.sessions : []
  const setLogs = Array.isArray(raw.setLogs) ? raw.setLogs : []
  const challengeDays = Array.isArray(raw.challengeDays) ? raw.challengeDays : []
  if (!Array.isArray(raw.weights)) errors.push('قائمة أوزان الجسم ناقصة أو مش صحيحة.')
  if (!Array.isArray(raw.sessions)) errors.push('قائمة التمرينات ناقصة أو مش صحيحة.')
  if (!Array.isArray(raw.setLogs)) errors.push('قائمة المجموعات ناقصة أو مش صحيحة.')
  weights.forEach((w, i) => {
    if (!isObj(w) || typeof w.date !== 'string' || typeof w.kg !== 'number') {
      errors.push(`وزن رقم ${i + 1} مش صحيح.`)
    }
  })
  setLogs.forEach((s, i) => {
    if (!isObj(s) || typeof s.exerciseId !== 'string' || typeof s.reps !== 'number' || typeof s.weight !== 'number') {
      errors.push(`مجموعة رقم ${i + 1} مش صحيحة.`)
    }
  })
  if (raw.profile !== null && raw.profile !== undefined && !isObj(raw.profile)) {
    errors.push('بيانات الملف الشخصي مش صحيحة.')
  }
  if (raw.plan !== null && raw.plan !== undefined && !isObj(raw.plan)) {
    errors.push('بيانات الخطة مش صحيحة.')
  }
  if (errors.length) return { ok: false, errors }
  const data: BackupPayload = {
    app: BACKUP_APP,
    version: raw.version as number,
    exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString(),
    profile: (raw.profile as Profile | null) ?? null,
    weights: weights as WeightEntry[],
    settings: (raw.settings as Settings | null) ?? null,
    plan: (raw.plan as UserPlan | null) ?? null,
    sessions: sessions as Session[],
    setLogs: setLogs as SetLog[],
    challengeDays: challengeDays as ChallengeDay[]
  }
  const summary = `${data.weights.length} وزن، ${data.sessions.length} تمرين، ${data.setLogs.length} مجموعة`
  return { ok: true, errors: [], data, summary }
}

export function makeBackup(input: {
  profile: Profile | null
  weights: WeightEntry[]
  settings: Settings | null
  plan: UserPlan | null
  sessions: Session[]
  setLogs: SetLog[]
  challengeDays?: ChallengeDay[]
}): BackupPayload {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    ...input
  }
}

export function downloadJson(payload: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
