import { useMemo, useState } from 'react'
import { useApp } from '../state'
import { db } from '../db/db'
import { useLive } from '../hooks/useLive'
import { CHALLENGES, EX_BY_ID } from '../data'
import { countOn } from '../lib/challenges'
import type { ChallengeDay } from '../db/db'
import type { TodayPlan } from '../lib/plan'
import { bmi, bmiLabel } from '../lib/bmi'
import { estimate1RM } from '../lib/progression'
import { Stepper } from '../components/Stepper'
import { dayName, formatDateKey, shortDateKey, todayKey, daysBetween } from '../lib/format'
import { IconFlame, IconPlay, IconTarget, IconTimer, IconTrophy, IconWarn, IconDumbbell } from '../components/Icons'
import type { TabKey } from '../components/TabBar'

interface Props {
  today: TodayPlan
  onStart: () => void
  onResume: () => void
  onOpenExercise: (id: string) => void
  onGo: (t: TabKey) => void
}

export function Home({ today, onStart, onResume, onOpenExercise, onGo }: Props) {
  const { profile, settings, weights, sessions, active } = useApp()
  const [newWeight, setNewWeight] = useState(profile?.weightKg ?? 0)
  const [saved, setSaved] = useState(false)
  const setLogs = useLive(() => db.setLogs.filter((l) => l.done).toArray(), [], [])
  const chRows = useLive<ChallengeDay[]>(() => db.challengeDays.toArray(), [], [])
  const doneSessions = sessions.filter((s) => s.status === 'done')

  const latestWeight = weights.length ? weights[weights.length - 1].kg : profile?.weightKg ?? 0
  const bmiValue = bmi(latestWeight, profile?.heightCm ?? 0)
  const bmiInfo = bmiLabel(bmiValue)

  const streak = useMemo(() => {
    if (doneSessions.length === 0) return 0
    const weekKey = (d: Date) => {
      const onejan = new Date(d.getFullYear(), 0, 1)
      const week = Math.floor((+d - +onejan) / 604800000)
      return `${d.getFullYear()}-${week}`
    }
    const weeks = new Set(doneSessions.map((s) => weekKey(new Date(s.startedAt))))
    let count = 0
    const now = new Date()
    for (let i = 0; i < 60; i++) {
      const probe = new Date(now.getTime() - i * 7 * 86400000)
      if (weeks.has(weekKey(probe))) count++
      else if (i > 0) break
    }
    return count
  }, [doneSessions])

  const topLifts = useMemo(() => {
    const best = new Map<string, number>()
    setLogs.forEach((l) => {
      const rm = estimate1RM(l.weight, l.reps)
      if (rm > (best.get(l.exerciseId) || 0)) best.set(l.exerciseId, rm)
    })
    return [...best.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, rm]) => ({ id, rm, ex: EX_BY_ID[id] }))
  }, [setLogs])

  const backupDue = useMemo(() => {
    const last = settings.lastBackupAt
    if (!last) {
      const since = profile?.createdAt ?? Date.now()
      return doneSessions.length >= 1 && daysBetween(since, Date.now()) >= settings.reminderDays
    }
    return daysBetween(last, Date.now()) >= settings.reminderDays
  }, [settings, doneSessions.length, profile])

  const saveWeight = async () => {
    if (!newWeight) return
    await db.weights.put({ date: todayKey(), kg: newWeight })
    await db.profile.update('me', { weightKg: newWeight })
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  const nextDayLabel = today.nextDay && today.nextWeekday != null
    ? `التمرين الجاي: ${today.nextDay.name} — ${dayName(new Date(Date.now() + ((today.nextWeekday - new Date().getDay() + 7) % 7) * 86400000))}`
    : ''

  return (
    <div className="screen">
      <header className="home-head">
        <div>
          <p className="muted">{dayName()} — {formatDateKey(todayKey())}</p>
          <h1>يلا نتمرن</h1>
        </div>
        <div className="streak" title="أسابيع متواصلة فيها تمرين">
          <IconFlame width={18} height={18} />
          <span>{streak}</span>
        </div>
      </header>

      {active ? (
        <section className="card hero hero-active">
          <span className="pill pill-accent">تمرين مفتوح</span>
          <h2>{active.dayName}</h2>
          <p className="muted">في تمرين لسه مخلصش، تقدر تكمله من غير ما تفقد أي مجموعة.</p>
          <button type="button" className="btn btn-primary btn-block" onClick={onResume}>
            <IconPlay width={18} height={18} /> كمّل التمرين
          </button>
        </section>
      ) : today.kind === 'workout' && today.day ? (
        <section className="card hero">
          <span className="pill pill-accent">تمرين النهارده</span>
          <h2>{today.day.name}</h2>
          <p className="muted">{today.day.exercises.length} تمرين — حوالي ٤٥ دقيقة</p>
          <ul className="mini-list">
            {today.day.exercises.slice(0, 3).map((e) => (
              <li key={e.exerciseId}>
                <IconDumbbell width={16} height={16} />
                <span>{EX_BY_ID[e.exerciseId]?.ar ?? e.exerciseId}</span>
                <small className="muted">{e.sets} × {e.repMin}-{e.repMax}</small>
              </li>
            ))}
            {today.day.exercises.length > 3 && <li className="muted">+{today.day.exercises.length - 3} تمرين كمان</li>}
          </ul>
          <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
            <IconPlay width={18} height={18} /> ابدأ التمرين
          </button>
        </section>
      ) : (
        <section className="card hero">
          <span className="pill">يوم راحة</span>
          <h2>النهارده راحة</h2>
          <p className="muted">{nextDayLabel || 'مفيش أيام تمرين محددة في خطتك.'}</p>
          <button type="button" className="btn btn-ghost btn-block" onClick={() => onGo('plan')}>
            شوف الخطة
          </button>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h3>تحديات النهاردة</h3>
          <IconTarget width={18} height={18} />
        </div>
        {(() => {
          const today = todayKey()
          const rows = CHALLENGES.map((c) => ({ c, count: countOn(chRows, c.id, today) }))
          const open = rows.filter((r) => r.count < r.c.target).slice(0, 3)
          const doneCount = rows.length - rows.filter((r) => r.count < r.c.target).length
          if (doneCount === rows.length) {
            return <p className="muted">خلصت كل التحديات النهاردة. شد حيلك بكرة.</p>
          }
          return (
            <ul className="ch-mini">
              {open.map(({ c, count }) => (
                <li key={c.id}>
                  <span>{c.ar}</span>
                  <small className="muted">{count} من {c.target}</small>
                </li>
              ))}
            </ul>
          )
        })()}
        <button type="button" className="btn btn-ghost btn-block" onClick={() => onGo('challenges')}>
          كل التحديات ({CHALLENGES.length})
        </button>
      </section>

      {backupDue && (
        <section className="card warn-card">
          <IconWarn width={18} height={18} />
          <div>
            <strong>خد نسخة احتياطية</strong>
            <p className="muted">بقالك فترة من غير نسخة، والبيانات كلها على الموبايل بس.</p>
          </div>
          <button type="button" className="btn btn-small" onClick={() => onGo('settings')}>اعملها</button>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h3>وزنك النهارده</h3>
          <span className={`pill pill-${bmiInfo.tone}`}>BMI {bmiValue} — {bmiInfo.label}</span>
        </div>
        <Stepper value={newWeight} onChange={setNewWeight} step={0.5} min={30} max={300} suffix="كجم" decimals />
        <button type="button" className="btn btn-primary btn-block" onClick={saveWeight}>
          {saved ? 'اتسجل ✓' : 'سجّل وزن النهارده'}
        </button>
        {weights.length > 1 && (
          <p className="muted small">
            آخر تسجيل قبل كده: {weights[weights.length - 2].kg} كجم في {shortDateKey(weights[weights.length - 2].date)}
          </p>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>أقوى أرقامك</h3>
          <IconTrophy width={18} height={18} />
        </div>
        {topLifts.length === 0 ? (
          <p className="muted">لسه مفيش أرقام مسجلة. أول تمرين هيبدأ التاريخ.</p>
        ) : (
          <ul className="pr-list">
            {topLifts.map((t) => (
              <li key={t.id}>
                <button type="button" className="link-btn" onClick={() => onOpenExercise(t.id)}>
                  {t.ex?.ar ?? t.id}
                </button>
                <span className="pr-value">{t.rm} كجم</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>آخر تمرينات</h3>
          <IconTimer width={18} height={18} />
        </div>
        {doneSessions.length === 0 ? (
          <p className="muted">مفيش تمرينات مسجلة لسه.</p>
        ) : (
          <ul className="history-list">
            {doneSessions.slice(-3).reverse().map((s) => (
              <li key={s.id}>
                <span>{s.dayName}</span>
                <small className="muted">{shortDateKey(s.date)}</small>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="btn btn-ghost btn-block" onClick={() => onGo('progress')}>
          كل السجل والتقدم
        </button>
      </section>
    </div>
  )
}
