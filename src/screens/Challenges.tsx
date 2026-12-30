import { useLive } from '../hooks/useLive'
import { db, type ChallengeDay } from '../db/db'
import { CHALLENGES, CHALLENGE_SOURCE, targetText, type Challenge } from '../data/challenges'
import { EX_BY_ID } from '../data'
import { todayKey } from '../lib/format'
import { clampCount, countOn, dayNumber, doneCount, doneDates, entryId, nextStep, shiftDate, streakOf } from '../lib/challenges'
import { ExerciseMedia } from '../components/ExerciseMedia'
import { IconBack, IconCheck, IconFlame, IconMinus, IconPlus, IconTarget, IconTrophy } from '../components/Icons'

function percent(count: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(100, Math.round((count / target) * 100))
}

export function Challenges({ onOpen }: { onOpen: (id: string) => void }) {
  const rows = useLive<ChallengeDay[]>(() => db.challengeDays.toArray(), [], [])
  const today = todayKey()
  const doneToday = CHALLENGES.filter((c) => countOn(rows, c.id, today) >= c.target).length

  return (
    <div className="screen">
      <header className="page-head">
        <h1>التحديات</h1>
        <span className="muted small">{doneToday} من {CHALLENGES.length} خلصوا النهاردة</span>
      </header>

      <p className="muted small ch-source">
        التمارين والتحديات دي من صفحة <b>{CHALLENGE_SOURCE}</b> اللي بعتّها. الاسم والعدد زي ما الصفحة كتبتهم.
      </p>

      <div className="ch-list">
        {CHALLENGES.map((c) => {
          const count = countOn(rows, c.id, today)
          const done = count >= c.target
          const streak = streakOf(rows, c.id, today)
          const ex = EX_BY_ID[c.exerciseId]
          const day = c.days ? dayNumber(rows, c.id, c.days, today) : 0
          return (
            <button key={c.id} type="button" className={`ch-card ${done ? 'ch-card-done' : ''}`} onClick={() => onOpen(c.id)}>
              <ExerciseMedia id={c.exerciseId} alt={ex?.ar ?? c.ar} animate={false} className="ch-thumb" />
              <div className="ch-body">
                <strong>{c.ar}</strong>
                <small className="muted">{targetText(c)}</small>
                <div className="ch-bar" aria-hidden="true">
                  <span style={{ width: `${percent(count, c.target)}%` }} />
                </div>
                <div className="ch-meta">
                  <span className={done ? 'ch-done-tag' : ''}>
                    {done ? <><IconCheck width={14} height={14} /> خلصت النهاردة</> : `${count} من ${c.target}`}
                  </span>
                  {streak > 0 && <span className="ch-streak"><IconFlame width={13} height={13} /> {streak}</span>}
                  {c.days ? <span className="pill pill-tiny">يوم {day} من {c.days}</span> : null}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <p className="muted small ch-foot">
        كل تحدٍ بيتسجل لوحده كل يوم. مش لازم تعملهم كلهم في يوم واحد — اختار اللي يناسب تمرينك.
      </p>
    </div>
  )
}

export function ChallengeDetail({
  id,
  onBack,
  onOpenExercise
}: {
  id: string
  onBack: () => void
  onOpenExercise: (id: string) => void
}) {
  const challenge = CHALLENGES.find((c) => c.id === id)
  const rows = useLive<ChallengeDay[]>(() => db.challengeDays.toArray(), [], [])
  const today = todayKey()

  if (!challenge) {
    return (
      <div className="screen">
        <button type="button" className="btn btn-ghost" onClick={onBack}><IconBack width={18} height={18} /> رجوع</button>
        <p>التحدي مش موجود.</p>
      </div>
    )
  }

  const c: Challenge = challenge
  const count = countOn(rows, c.id, today)
  const done = count >= c.target
  const streak = streakOf(rows, c.id, today)
  const daysDone = doneCount(rows, c.id)
  const step = nextStep(c)
  const ex = EX_BY_ID[c.exerciseId]

  const save = async (next: number) => {
    const value = clampCount(c, next)
    await db.challengeDays.put({
      id: entryId(c.id, today),
      challengeId: c.id,
      date: today,
      count: value,
      done: value >= c.target,
      ts: Date.now()
    })
  }

  const trackDates = doneDates(rows, c.id)
  const firstDate = trackDates[0] ?? today

  return (
    <div className="screen detail-screen">
      <header className="detail-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="رجوع">
          <IconBack width={20} height={20} />
        </button>
        <div>
          <h1>{c.ar}</h1>
          <p className="muted small">{targetText(c)}</p>
        </div>
      </header>

      <section className={`card ch-hero ${done ? 'ch-hero-done' : ''}`}>
        <div className="ch-hero-top">
          <div>
            <p className="muted small">النهاردة</p>
            <div className="ch-big">
              <strong>{count}</strong>
              <span className="muted">/ {c.target}</span>
            </div>
          </div>
          <IconTarget width={30} height={30} />
        </div>
        <div className="ch-bar ch-bar-lg" aria-hidden="true">
          <span style={{ width: `${percent(count, c.target)}%` }} />
        </div>
        <div className="ch-actions">
          <button type="button" className="btn btn-ghost" onClick={() => save(count - step)} disabled={count === 0} aria-label={`ناقص ${step}`}>
            <IconMinus width={18} height={18} /> {step}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => save(count + step)} aria-label={`زود ${step}`}>
            <IconPlus width={18} height={18} /> {step}
          </button>
        </div>
        {done ? (
          <button type="button" className="btn btn-ghost btn-block" onClick={() => save(0)}>
            امسح تسجيل النهاردة
          </button>
        ) : (
          <button type="button" className="btn btn-ghost btn-block" onClick={() => save(c.target)}>
            <IconCheck width={18} height={18} /> خلّصت التحدي النهاردة
          </button>
        )}
      </section>

      <div className="ch-stats">
        <div className="ch-stat">
          <IconFlame width={16} height={16} />
          <strong>{streak}</strong>
          <span className="muted small">أيام متواصلة</span>
        </div>
        <div className="ch-stat">
          <IconTrophy width={16} height={16} />
          <strong>{daysDone}</strong>
          <span className="muted small">إجمالي الأيام</span>
        </div>
      </div>

      {c.days ? (
        <section className="card">
          <div className="card-head">
            <h3>خط الـ {c.days} يوم</h3>
            <span className="muted small">يوم {dayNumber(rows, c.id, c.days, today)} من {c.days}</span>
          </div>
          <div className="ch-dots" role="list" aria-label="أيام التحدي">
            {Array.from({ length: c.days }, (_, i) => {
              const date = shiftDate(firstDate, i)
              const isDone = trackDates.includes(date)
              return (
                <span
                  key={date}
                  role="listitem"
                  className={`ch-dot ${isDone ? 'ch-dot-on' : ''} ${date === today ? 'ch-dot-today' : ''}`}
                  title={date}
                />
              )
            })}
          </div>
        </section>
      ) : null}

      <section className="card">
        <h2>كلام البوست الأصلي</h2>
        <p className="quote ltr" dir="ltr">{c.quote}</p>
        <p className="muted small">المصدر: {CHALLENGE_SOURCE}</p>
      </section>

      {ex && (
        <section className="card">
          <h2>طريقة الأداء</h2>
          <ExerciseMedia id={ex.id} alt={ex.ar} className="detail-media" />
          <ol className="steps">
            {ex.steps.map((s, i) => (
              <li key={i}><span className="step-num">{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
          <button type="button" className="btn btn-ghost btn-block" onClick={() => onOpenExercise(ex.id)}>
            كل تفاصيل التمرين
          </button>
        </section>
      )}

      <p className="muted small">
        لو حسيت بألم حاد أو دوخة، وقف. التحديات دي أهداف يومية، مش بديل عن التسخين أو التدرج.
      </p>
    </div>
  )
}
