import { useMemo, useState } from 'react'
import { EXERCISES, EQUIPMENT_AR, MUSCLE_AR, type Equipment, type Muscle } from '../data'
import { ExerciseMedia } from '../components/ExerciseMedia'
import { IconSearch } from '../components/Icons'

interface Props {
  onOpen: (id: string) => void
}

const MUSCLES: Muscle[] = ['chest', 'back', 'lats', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'abs', 'traps', 'lowerBack', 'forearms']
const EQUIPMENT: Equipment[] = ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'kettlebell', 'other']

export function Library({ onOpen }: Props) {
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState<Muscle | 'all'>('all')
  const [equipment, setEquipment] = useState<Equipment | 'all'>('all')

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return EXERCISES.filter((e) => {
      if (muscle !== 'all' && e.primary !== muscle) return false
      if (equipment !== 'all' && e.equipment !== equipment) return false
      if (!needle) return true
      return (
        e.ar.toLowerCase().includes(needle) ||
        e.en.toLowerCase().includes(needle) ||
        MUSCLE_AR[e.primary].includes(needle)
      )
    })
  }, [q, muscle, equipment])

  return (
    <div className="screen">
      <header className="page-head">
        <h1>التمارين</h1>
        <span className="muted small">{results.length} من {EXERCISES.length}</span>
      </header>

      <div className="search-box">
        <IconSearch width={18} height={18} />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث بالعربي أو الإنجليزي"
          aria-label="بحث في التمارين"
        />
      </div>

      <div className="chip-scroll" role="group" aria-label="فلترة حسب العضلة">
        <button type="button" className={`chip ${muscle === 'all' ? 'chip-on' : ''}`} onClick={() => setMuscle('all')}>الكل</button>
        {MUSCLES.map((m) => (
          <button key={m} type="button" className={`chip ${muscle === m ? 'chip-on' : ''}`} onClick={() => setMuscle(m)}>
            {MUSCLE_AR[m]}
          </button>
        ))}
      </div>

      <div className="chip-scroll" role="group" aria-label="فلترة حسب الأداة">
        <button type="button" className={`chip ${equipment === 'all' ? 'chip-on' : ''}`} onClick={() => setEquipment('all')}>كل الأدوات</button>
        {EQUIPMENT.map((eq) => (
          <button key={eq} type="button" className={`chip ${equipment === eq ? 'chip-on' : ''}`} onClick={() => setEquipment(eq)}>
            {EQUIPMENT_AR[eq]}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="empty">
          <p>مفيش تمرين بالاسم ده.</p>
          <button type="button" className="btn btn-ghost" onClick={() => { setQ(''); setMuscle('all'); setEquipment('all') }}>
            مسح الفلاتر
          </button>
        </div>
      ) : (
        <div className="ex-grid">
          {results.map((e) => (
            <button key={e.id} type="button" className="ex-card" onClick={() => onOpen(e.id)}>
              <ExerciseMedia id={e.id} alt={e.ar} animate={false} />
              <div className="ex-card-body">
                <strong>{e.ar}</strong>
                <small className="muted ltr" dir="ltr">{e.en}</small>
                <span className="ex-meta">{MUSCLE_AR[e.primary]} · {EQUIPMENT_AR[e.equipment]}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
