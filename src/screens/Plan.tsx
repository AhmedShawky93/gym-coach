import { useMemo, useState } from 'react'
import { useApp } from '../state'
import { db, type PlanDay, type PlanExercise } from '../db/db'
import { EXERCISES, EX_BY_ID, MUSCLE_AR, TEMPLATES, getExercise } from '../data'
import { Sheet } from '../components/Sheet'
import { Stepper } from '../components/Stepper'
import { buildPlan, weekdaysFor } from '../lib/plan'
import { IconEdit, IconPlay, IconPlus, IconSwap, IconTrash } from '../components/Icons'
import { dayName } from '../lib/format'

const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]

interface Props {
  onStartDay: (day: PlanDay) => void
  onOpenExercise: (id: string) => void
}

type Editing =
  | { kind: 'sets'; dayId: string; index: number }
  | { kind: 'swap'; dayId: string; index: number }
  | { kind: 'add'; dayId: string }
  | { kind: 'template' }
  | null

export function Plan({ onStartDay, onOpenExercise }: Props) {
  const { plan } = useApp()
  const [editing, setEditing] = useState<Editing>(null)
  const [swapMuscle, setSwapMuscle] = useState<string>('')

  const today = new Date().getDay()

  const schedule = useMemo(() => {
    if (!plan) return []
    return WEEK_ORDER.map((wd) => {
      const idx = plan.weekdays.indexOf(wd)
      return {
        weekday: wd,
        label: dayName(new Date(2024, 0, 6 + ((wd - 6 + 7) % 7))),
        day: idx >= 0 ? plan.days[idx % plan.days.length] : null
      }
    })
  }, [plan])

  if (!plan) return <div className="screen"><p className="muted">لسه مفيش خطة.</p></div>

  const saveDays = async (days: PlanDay[]) => {
    await db.plans.put({ ...plan, days })
  }

  const setDaysPerWeek = async (n: number) => {
    await db.plans.put({ ...plan, daysPerWeek: n, weekdays: weekdaysFor(n) })
  }

  const switchTemplate = async (templateId: string) => {
    const next = buildPlan(templateId, plan.daysPerWeek)
    await db.plans.put(next)
    setEditing(null)
  }

  const editExercise = (dayId: string, index: number, patch: Partial<PlanExercise>) => {
    const days = plan.days.map((d) =>
      d.id === dayId
        ? { ...d, exercises: d.exercises.map((e, i) => (i === index ? { ...e, ...patch } : e)) }
        : d
    )
    void saveDays(days)
  }

  const removeExercise = (dayId: string, index: number) => {
    const days = plan.days.map((d) =>
      d.id === dayId ? { ...d, exercises: d.exercises.filter((_, i) => i !== index) } : d
    )
    void saveDays(days)
    setEditing(null)
  }

  const swapExercise = (dayId: string, index: number, newId: string) => {
    editExercise(dayId, index, { exerciseId: newId })
    setEditing(null)
  }

  const addExercise = (dayId: string, exerciseId: string) => {
    const days = plan.days.map((d) =>
      d.id === dayId ? { ...d, exercises: [...d.exercises, { exerciseId, sets: 3, repMin: 8, repMax: 12 }] } : d
    )
    void saveDays(days)
    setEditing(null)
  }

  const currentEx = editing && editing.kind !== 'template' && editing.kind !== 'add'
    ? plan.days.find((d) => d.id === editing.dayId)?.exercises[editing.index]
    : undefined

  const swapOptions = currentEx
    ? EXERCISES.filter((e) => e.primary === (swapMuscle || getExercise(currentEx.exerciseId)?.primary))
    : []

  return (
    <div className="screen">
      <header className="page-head">
        <h1>الخطة</h1>
        <button type="button" className="btn btn-small btn-ghost" onClick={() => setEditing({ kind: 'template' })}>
          تغيير الخطة
        </button>
      </header>

      <section className="card">
        <div className="card-head">
          <h3>{TEMPLATES.find((t) => t.id === plan.templateId)?.name}</h3>
          <span className="pill">{plan.daysPerWeek} أيام/أسبوع</span>
        </div>
        <div className="chip-row">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button key={n} type="button" className={`chip ${plan.daysPerWeek === n ? 'chip-on' : ''}`} onClick={() => setDaysPerWeek(n)}>
              {n}
            </button>
          ))}
        </div>
        <div className="week-grid">
          {schedule.map((s) => (
            <div key={s.weekday} className={`week-day ${s.weekday === today ? 'week-today' : ''} ${s.day ? 'week-work' : ''}`}>
              <span className="week-name">{s.label.slice(0, 7)}</span>
              <span className="week-val">{s.day ? s.day.name.split('—')[0].trim().slice(0, 9) : 'راحة'}</span>
            </div>
          ))}
        </div>
      </section>

      {plan.days.map((day) => (
        <section key={day.id} className="card day-card">
          <div className="card-head">
            <h3>{day.name}</h3>
            <span className="muted small">{day.exercises.length} تمرين</span>
          </div>
          <ul className="day-list">
            {day.exercises.map((e, i) => {
              const ex = EX_BY_ID[e.exerciseId]
              return (
                <li key={`${e.exerciseId}-${i}`}>
                  <button type="button" className="link-btn" onClick={() => onOpenExercise(e.exerciseId)}>
                    {ex?.ar ?? e.exerciseId}
                  </button>
                  <span className="muted small">{e.sets} × {e.repMin}-{e.repMax}</span>
                  <span className="row-actions">
                    <button type="button" className="icon-btn" aria-label="تعديل المجموعات" onClick={() => setEditing({ kind: 'sets', dayId: day.id, index: i })}>
                      <IconEdit width={16} height={16} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="تبديل التمرين" onClick={() => { setSwapMuscle(''); setEditing({ kind: 'swap', dayId: day.id, index: i }) }}>
                      <IconSwap width={16} height={16} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="مسح التمرين" onClick={() => removeExercise(day.id, i)}>
                      <IconTrash width={15} height={15} />
                    </button>
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="row-2">
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setEditing({ kind: 'add', dayId: day.id })}>
              <IconPlus width={16} height={16} /> زوّد تمرين
            </button>
            <button type="button" className="btn btn-primary btn-small" onClick={() => onStartDay(day)}>
              <IconPlay width={16} height={16} /> ابدأ
            </button>
          </div>
        </section>
      ))}

      <Sheet open={editing?.kind === 'sets'} title="تعديل المجموعات" onClose={() => setEditing(null)}>
        {currentEx && editing && editing.kind === 'sets' && (
          <div className="stack">
            <p className="muted">{getExercise(currentEx.exerciseId)?.ar}</p>
            <Stepper label="عدد المجموعات" value={currentEx.sets} onChange={(v) => editExercise(editing.dayId, editing.index, { sets: Math.max(1, Math.round(v)) })} step={1} min={1} max={10} />
            <Stepper label="أقل تكرار" value={currentEx.repMin} onChange={(v) => editExercise(editing.dayId, editing.index, { repMin: Math.max(1, Math.round(v)), repMax: Math.max(Math.round(v), currentEx.repMax) })} step={1} min={1} max={50} />
            <Stepper label="أعلى تكرار" value={currentEx.repMax} onChange={(v) => editExercise(editing.dayId, editing.index, { repMax: Math.max(currentEx.repMin, Math.round(v)) })} step={1} min={1} max={50} />
            <button type="button" className="btn btn-primary btn-block" onClick={() => setEditing(null)}>تم</button>
          </div>
        )}
      </Sheet>

      <Sheet open={editing?.kind === 'swap'} title="بدّل التمرين" onClose={() => setEditing(null)}>
        {currentEx && editing && editing.kind === 'swap' && (
          <div className="stack">
            <p className="muted">
              بدائل لنفس العضلة ({MUSCLE_AR[getExercise(currentEx.exerciseId)!.primary]})
            </p>
            <div className="chip-scroll">
              {[...new Set(EXERCISES.map((e) => e.primary))].map((m) => (
                <button key={m} type="button" className={`chip ${(swapMuscle || getExercise(currentEx.exerciseId)?.primary) === m ? 'chip-on' : ''}`} onClick={() => setSwapMuscle(m)}>
                  {MUSCLE_AR[m]}
                </button>
              ))}
            </div>
            <div className="stack">
              {swapOptions.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={`option ${e.id === currentEx.exerciseId ? 'option-on' : ''}`}
                  onClick={() => swapExercise(editing.dayId, editing.index, e.id)}
                >
                  <span>{e.ar}</span>
                  <small className="muted ltr" dir="ltr">{e.en}</small>
                </button>
              ))}
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={editing?.kind === 'add'} title="زوّد تمرين" onClose={() => setEditing(null)}>
        {editing && editing.kind === 'add' && (
          <div className="stack scroll-y">
            {EXERCISES.map((e) => (
              <button key={e.id} type="button" className="option" onClick={() => addExercise(editing.dayId, e.id)}>
                <span>{e.ar}</span>
                <small className="muted">{MUSCLE_AR[e.primary]}</small>
              </button>
            ))}
          </div>
        )}
      </Sheet>

      <Sheet open={editing?.kind === 'template'} title="اختار خطة" onClose={() => setEditing(null)}>
        <div className="stack">
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button" className={`option ${t.id === plan.templateId ? 'option-on' : ''}`} onClick={() => switchTemplate(t.id)}>
              <span>{t.name}</span>
              <small className="muted">{t.blurb}</small>
            </button>
          ))}
          <p className="muted small">تغيير الخطة بيعيد بناء أيام التمرين، لكن سجل التمرينات القديم بيفضل زي ما هو.</p>
        </div>
      </Sheet>
    </div>
  )
}
