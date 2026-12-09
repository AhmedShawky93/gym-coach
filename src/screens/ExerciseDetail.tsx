import { useState } from 'react'
import { EQUIPMENT_AR, LEVEL_AR, MUSCLE_AR, getExercise } from '../data'
import { ExerciseMedia } from '../components/ExerciseMedia'
import { IconBack, IconYoutube } from '../components/Icons'

export function ExerciseDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const ex = getExercise(id)
  const [online, setOnline] = useState(navigator.onLine)

  if (!ex) {
    return (
      <div className="screen">
        <button type="button" className="btn btn-ghost" onClick={onBack}><IconBack width={18} height={18} /> رجوع</button>
        <p>التمرين مش موجود.</p>
      </div>
    )
  }

  const youtube = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.en + ' proper form')}`

  return (
    <div className="screen detail-screen">
      <header className="detail-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="رجوع">
          <IconBack width={20} height={20} />
        </button>
        <div>
          <h1>{ex.ar}</h1>
          <p className="muted ltr" dir="ltr">{ex.en}</p>
        </div>
      </header>

      <ExerciseMedia id={ex.id} alt={ex.ar} className="detail-media" />

      <div className="pill-row">
        <span className="pill pill-accent">{MUSCLE_AR[ex.primary]}</span>
        <span className="pill">{EQUIPMENT_AR[ex.equipment]}</span>
        <span className="pill">{LEVEL_AR[ex.level]}</span>
        <span className="pill">{ex.compound ? 'مركب' : 'عزل'}</span>
      </div>

      {ex.secondary.length > 0 && (
        <p className="muted small">بيشتغل كمان على: {ex.secondary.map((m) => MUSCLE_AR[m]).join('، ')}</p>
      )}

      <section className="card">
        <h2>طريقة الأداء</h2>
        <ol className="steps">
          {ex.steps.map((s, i) => (
            <li key={i}><span className="step-num">{i + 1}</span><span>{s}</span></li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2>أخطاء شائعة</h2>
        <ul className="mistakes">
          {ex.mistakes.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </section>

      <section className="card tip-card">
        <h2>نصيحة أمان</h2>
        <p>{ex.tip}</p>
      </section>

      <button
        type="button"
        className="btn btn-ghost btn-block"
        disabled={!online}
        onClick={() => window.open(youtube, '_blank', 'noopener')}
        onMouseEnter={() => setOnline(navigator.onLine)}
        onFocus={() => setOnline(navigator.onLine)}
      >
        <IconYoutube width={18} height={18} />
        {online ? 'شوف فيديو على يوتيوب' : 'يوتيوب محتاج إنترنت (مش متاح أوفلاين)'}
      </button>
    </div>
  )
}
