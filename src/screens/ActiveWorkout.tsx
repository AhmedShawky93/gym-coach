import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { db, logId, type Session, type SetLog } from '../db/db'
import { useApp } from '../state'
import { useLive } from '../hooks/useLive'
import { EX_BY_ID, getExercise } from '../data'
import { Stepper } from '../components/Stepper'
import { lastPerformance, type LastPerformance } from '../lib/plan'
import { suggestNext, estimate1RM } from '../lib/progression'
import { clockText } from '../lib/format'
import { IconCheck, IconClose, IconPlus, IconTimer, IconTrash, IconWarn } from '../components/Icons'

interface Props {
  sessionId: number
  onExit: () => void
}

interface Draft {
  weight: number
  reps: number
}

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.55)
  } catch {
    /* الصوت مش مدعوم */
  }
}

export function ActiveWorkout({ sessionId, onExit }: Props) {
  const { settings } = useApp()
  const logs = useLive(() => db.setLogs.where('sessionId').equals(sessionId).toArray(), [sessionId], [] as SetLog[])
  const session = useLive(() => db.sessions.get(sessionId), [sessionId], undefined as Session | undefined)
  const [draft, setDraft] = useState<Record<string, Draft>>({})
  const [last, setLast] = useState<Record<string, LastPerformance | null>>({})
  const [rest, setRest] = useState<{ endAt: number; total: number; label: string } | null>(null)
  const [now, setNow] = useState(Date.now())
  const [hintsOff, setHintsOff] = useState<Record<string, boolean>>({})
  const seeded = useRef(false)

  useEffect(() => {
    if (seeded.current || logs.length === 0) return
    seeded.current = true
    const d: Record<string, Draft> = {}
    logs.forEach((l) => {
      d[l.id] = { weight: l.weight, reps: l.reps }
    })
    setDraft(d)
    const ids = [...new Set(logs.map((l) => l.exerciseId))]
    Promise.all(ids.map(async (id) => [id, await lastPerformance(id, sessionId)] as const)).then((pairs) => {
      setLast(Object.fromEntries(pairs))
    })
  }, [logs, sessionId])

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!rest) return
    if (rest.endAt - now <= 0) {
      if (navigator.vibrate) navigator.vibrate([200, 120, 200])
      if (settings.beep) beep()
      setRest(null)
    }
  }, [now, rest, settings.beep])

  useEffect(() => {
    let sentinel: { release: () => Promise<void> } | null = null
    const request = async () => {
      try {
        const nav = navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }
        if (nav.wakeLock && document.visibilityState === 'visible') {
          sentinel = await nav.wakeLock.request('screen')
        }
      } catch {
        /* الشاشة مش هتفضل صاحية */
      }
    }
    request()
    const onVis = () => {
      if (document.visibilityState === 'visible') request()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      sentinel?.release().catch(() => undefined)
    }
  }, [])

  const groups = useMemo(() => {
    const map = new Map<string, SetLog[]>()
    logs.forEach((l) => {
      const arr = map.get(l.exerciseId) || []
      arr.push(l)
      map.set(l.exerciseId, arr)
    })
    return [...map.entries()].map(([exerciseId, rows]) => ({
      exerciseId,
      rows: rows.sort((a, b) => a.setIndex - b.setIndex)
    }))
  }, [logs])

  const doneCount = logs.filter((l) => l.done).length
  const totalCount = logs.length
  const progress = totalCount ? Math.round((doneCount / totalCount) * 100) : 0

  const update = (row: SetLog, patch: Partial<Draft>) => {
    const cur = draft[row.id] || { weight: row.weight, reps: row.reps }
    const next = { ...cur, ...patch }
    setDraft((prev) => ({ ...prev, [row.id]: next }))
    void db.setLogs.update(row.id, { weight: next.weight, reps: next.reps, ts: Date.now() })
  }

  const toggle = async (row: SetLog, exerciseId: string) => {
    const d = draft[row.id] || { weight: row.weight, reps: row.reps }
    const becomingDone = !row.done
    await db.setLogs.update(row.id, {
      weight: d.weight,
      reps: d.reps,
      done: becomingDone,
      ts: Date.now()
    })
    if (becomingDone) {
      const ex = getExercise(exerciseId)
      const seconds = ex?.compound ? settings.restCompound : settings.restAccessory
      setRest({ endAt: Date.now() + seconds * 1000, total: seconds, label: ex?.ar ?? '' })
      if (navigator.vibrate) navigator.vibrate(40)
    }
  }

  const addSet = async (exerciseId: string) => {
    const rows = logs.filter((l) => l.exerciseId === exerciseId)
    const nextIndex = rows.length ? Math.max(...rows.map((r) => r.setIndex)) + 1 : 0
    const prev = rows[rows.length - 1]
    const id = logId(sessionId, exerciseId, nextIndex)
    await db.setLogs.put({
      id,
      sessionId,
      exerciseId,
      setIndex: nextIndex,
      weight: prev ? prev.weight : 0,
      reps: prev ? prev.reps : 0,
      done: false,
      ts: Date.now()
    })
    setDraft((p) => ({ ...p, [id]: { weight: prev ? prev.weight : 0, reps: prev ? prev.reps : 0 } }))
  }

  const removeSet = async (row: SetLog) => {
    await db.setLogs.delete(row.id)
  }

  const finish = async () => {
    await db.sessions.update(sessionId, { status: 'done', finishedAt: Date.now() })
    onExit()
  }

  const cancel = async () => {
    if (!window.confirm('متأكد إنك عايز تلغي التمرين؟ كل اللي سجلته هيتمسح.')) return
    await db.setLogs.where('sessionId').equals(sessionId).delete()
    await db.sessions.delete(sessionId)
    onExit()
  }

  const restLeft = rest ? Math.max(0, Math.ceil((rest.endAt - now) / 1000)) : 0
  const restPct = rest ? Math.min(100, Math.max(0, ((rest.total - restLeft) / rest.total) * 100)) : 0

  return (
    <div className="screen workout-screen">
      <header className="workout-head">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="رجوع">
          <IconClose width={20} height={20} />
        </button>
        <div className="workout-title">
          <h1>{session?.dayName ?? 'تمرين'}</h1>
          <span className="muted small">{doneCount} من {totalCount} مجموعة خلصت</span>
        </div>
        <button type="button" className="btn btn-small btn-primary" onClick={finish}>
          خلصت
        </button>
      </header>

      <div className="bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${progress}%` }} />
      </div>

      {groups.map(({ exerciseId, rows }) => {
        const ex = EX_BY_ID[exerciseId]
        const lastPerf = last[exerciseId] ?? null
        const doneSets = rows.filter((r) => r.done)
        const plan = { repMin: 8, repMax: 12 }
        const hint = lastPerf
          ? suggestNext(doneSets.length ? doneSets.map((r) => ({ weight: r.weight, reps: r.reps })) : [lastPerf], plan.repMin, plan.repMax, !!ex && !ex.compound)
          : null
        const best = doneSets.reduce((m, r) => Math.max(m, estimate1RM(r.weight, r.reps)), 0)
        return (
          <section key={exerciseId} className="card exercise-card">
            <div className="card-head">
              <div>
                <h3>{ex?.ar ?? exerciseId}</h3>
                <small className="muted ltr" dir="ltr">{ex?.en ?? ''}</small>
              </div>
              {best > 0 && <span className="pill">أفضل 1RM {best}</span>}
            </div>

            {lastPerf && (
              <p className="muted small">
                آخر مرة ({lastPerf.date}): {lastPerf.weight} كجم × {lastPerf.reps} — اتعبّت لوحدها في الخانات.
              </p>
            )}

            {hint && !hintsOff[exerciseId] && hint.kind !== 'first' && (
              <div className={`hint hint-${hint.kind}`}>
                <IconTimer width={16} height={16} />
                <span>{hint.text}</span>
                <button type="button" className="icon-btn" aria-label="إخفاء التلميح" onClick={() => setHintsOff((p) => ({ ...p, [exerciseId]: true }))}>
                  <IconClose width={14} height={14} />
                </button>
              </div>
            )}

            <div className="set-table">
              {rows.map((row, i) => {
                const d = draft[row.id] || { weight: row.weight, reps: row.reps }
                return (
                  <div key={row.id} className={`set-row ${row.done ? 'set-done' : ''}`}>
                    <div className="set-top">
                      <span className="set-index">مجموعة {i + 1}</span>
                      <span className="set-actions">
                        <button
                          type="button"
                          className={`set-check ${row.done ? 'set-check-on' : ''}`}
                          onClick={() => toggle(row, exerciseId)}
                          aria-label={row.done ? 'إلغاء المجموعة' : 'خلصت المجموعة'}
                        >
                          <IconCheck width={20} height={20} />
                        </button>
                        <button type="button" className="icon-btn set-del" onClick={() => removeSet(row)} aria-label="مسح المجموعة">
                          <IconTrash width={16} height={16} />
                        </button>
                      </span>
                    </div>
                    <div className="set-fields">
                      <Stepper label="الوزن (كجم)" value={d.weight} onChange={(v) => update(row, { weight: v })} step={2.5} min={0} max={500} decimals />
                      <Stepper label="التكرارات" value={d.reps} onChange={(v) => update(row, { reps: v })} step={1} min={0} max={100} />
                    </div>
                  </div>
                )
              })}
            </div>

            <button type="button" className="btn btn-ghost btn-block btn-small" onClick={() => addSet(exerciseId)}>
              <IconPlus width={16} height={16} /> زوّد مجموعة
            </button>
          </section>
        )
      })}

      <button type="button" className="btn btn-danger btn-block" onClick={cancel}>
        إلغاء التمرين
      </button>

      {rest && createPortal(
        <div className="rest-bar" role="status">
          <div className="rest-fill" style={{ width: `${restPct}%` }} />
          <div className="rest-content">
            <IconTimer width={18} height={18} />
            <span className="rest-time">{clockText(restLeft)}</span>
            <span className="muted small">{rest.label}</span>
            <button type="button" className="btn btn-small" onClick={() => setRest(rest ? { ...rest, endAt: rest.endAt + 30000, total: rest.total + 30 } : null)}>
              +30 ث
            </button>
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setRest(null)}>
              تخطي
            </button>
          </div>
        </div>,
        document.body
      )}

      {totalCount > 0 && doneCount === 0 && (
        <p className="muted small center">
          <IconWarn width={14} height={14} /> الأرقام بتتحفظ لوحدها بعد كل تغيير، فلو القفل قفل الشاشة كل حاجة هترجع زي ما هي.
        </p>
      )}
    </div>
  )
}
