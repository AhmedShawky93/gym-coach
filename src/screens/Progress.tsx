import { useMemo, useState } from 'react'
import { useApp } from '../state'
import { db } from '../db/db'
import { useLive } from '../hooks/useLive'
import { EX_BY_ID } from '../data'
import { LineChart } from '../components/LineChart'
import { bmi, bmiLabel, healthyWeightRange } from '../lib/bmi'
import { estimate1RM, volumeOf } from '../lib/progression'
import { keyToDate, shortDateKey, formatDateKey } from '../lib/format'
import { IconTrophy } from '../components/Icons'

const RANGES: { key: number; label: string }[] = [
  { key: 7, label: '٧ أيام' },
  { key: 30, label: '٣٠ يوم' },
  { key: 90, label: '٩٠ يوم' },
  { key: 0, label: 'الكل' }
]

export function Progress() {
  const { profile, weights, sessions } = useApp()
  const [range, setRange] = useState(30)
  const [selected, setSelected] = useState<string | null>(null)
  const logs = useLive(() => db.setLogs.filter((l) => l.done).toArray(), [], [])
  const done = sessions.filter((s) => s.status === 'done')

  const cutoff = range === 0 ? 0 : Date.now() - range * 86400000
  const weightPoints = useMemo(
    () =>
      weights
        .filter((w) => keyToDate(w.date).getTime() >= cutoff)
        .map((w) => ({ label: shortDateKey(w.date), value: w.kg })),
    [weights, cutoff]
  )

  const exercisesWithData = useMemo(() => {
    const ids = [...new Set(logs.map((l) => l.exerciseId))]
    return ids
      .map((id) => {
        const rows = logs.filter((l) => l.exerciseId === id)
        const best = rows.reduce((m, l) => Math.max(m, estimate1RM(l.weight, l.reps)), 0)
        return { id, best, count: rows.length }
      })
      .sort((a, b) => b.best - a.best)
  }, [logs])

  const sessionById = useMemo(() => new Map(done.map((s) => [s.id!, s])), [done])

  const exercisePoints = useMemo(() => {
    if (!selected) return []
    const bySession = new Map<number, number>()
    logs
      .filter((l) => l.exerciseId === selected)
      .forEach((l) => {
        const rm = estimate1RM(l.weight, l.reps)
        if (rm > (bySession.get(l.sessionId) || 0)) bySession.set(l.sessionId, rm)
      })
    return [...bySession.entries()]
      .filter(([sid]) => sessionById.has(sid))
      .sort((a, b) => (sessionById.get(a[0])!.startedAt - sessionById.get(b[0])!.startedAt))
      .map(([sid, rm]) => ({ label: shortDateKey(sessionById.get(sid)!.date), value: rm }))
  }, [selected, logs, sessionById])

  const latest = weights.length ? weights[weights.length - 1].kg : profile?.weightKg ?? 0
  const bmiValue = bmi(latest, profile?.heightCm ?? 0)
  const bmiInfo = bmiLabel(bmiValue)
  const healthy = profile ? healthyWeightRange(profile.heightCm) : null

  const history = useMemo(() => {
    return done
      .slice()
      .sort((a, b) => b.startedAt - a.startedAt)
      .slice(0, 20)
      .map((s) => {
        const rows = logs.filter((l) => l.sessionId === s.id)
        return {
          session: s,
          sets: rows.length,
          volume: Math.round(volumeOf(rows.map((r) => ({ weight: r.weight, reps: r.reps }))))
        }
      })
  }, [done, logs])

  return (
    <div className="screen">
      <header className="page-head">
        <h1>التقدم</h1>
      </header>

      <section className="card">
        <div className="card-head">
          <h3>الوزن</h3>
          <span className={`pill pill-${bmiInfo.tone}`}>BMI {bmiValue}</span>
        </div>
        <div className="chip-row">
          {RANGES.map((r) => (
            <button key={r.key} type="button" className={`chip ${range === r.key ? 'chip-on' : ''}`} onClick={() => setRange(r.key)}>
              {r.label}
            </button>
          ))}
        </div>
        {weightPoints.length === 0 ? (
          <div className="empty">
            <p>مفيش أوزان مسجلة في الفترة دي.</p>
            <small className="muted">سجّل وزنك من الرئيسية عشان يبدأ الرسم.</small>
          </div>
        ) : (
          <LineChart data={weightPoints} unit=" كجم" />
        )}
        <p className="muted small">
          {bmiInfo.label}
          {healthy ? ` — الوزن الصحي لطولك بين ${healthy.min} و ${healthy.max} كجم` : ''}
        </p>
      </section>

      <section className="card">
        <div className="card-head">
          <h3>تقدم التمارين</h3>
          <IconTrophy width={18} height={18} />
        </div>
        {exercisesWithData.length === 0 ? (
          <div className="empty">
            <p>لسه مفيش مجموعات مسجلة.</p>
            <small className="muted">أول ما تخلص مجموعة في تمرين، هتظهر هنا مع رسم للتقدم.</small>
          </div>
        ) : (
          <>
            <div className="chip-scroll">
              {exercisesWithData.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={`chip ${selected === e.id ? 'chip-on' : ''}`}
                  onClick={() => setSelected(selected === e.id ? null : e.id)}
                >
                  {EX_BY_ID[e.id]?.ar ?? e.id}
                </button>
              ))}
            </div>
            {selected && (
              <div className="mt">
                <p className="muted small">
                  أفضل 1RM تقديري: {exercisesWithData.find((e) => e.id === selected)?.best} كجم
                </p>
                <LineChart data={exercisePoints} unit=" كجم" />
              </div>
            )}
          </>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h3>سجل التمرينات</h3>
          <span className="muted small">{done.length} تمرين</span>
        </div>
        {history.length === 0 ? (
          <p className="muted">مفيش تمرينات مكتملة لسه.</p>
        ) : (
          <ul className="history-full">
            {history.map((h) => (
              <li key={h.session.id}>
                <div>
                  <strong>{h.session.dayName}</strong>
                  <small className="muted">{formatDateKey(h.session.date)}</small>
                </div>
                <div className="history-meta">
                  <span>{h.sets} مجموعة</span>
                  <span>{h.volume} كجم حجم</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
