import { useMemo, useState } from 'react'
import { db, ensureSettings, type Profile } from '../db/db'
import { TEMPLATES, recommendTemplate, type Level } from '../data'
import { Stepper } from '../components/Stepper'
import { bmi, bmiLabel } from '../lib/bmi'
import { buildPlan } from '../lib/plan'
import { todayKey } from '../lib/format'
import { IconCheck } from '../components/Icons'

const LEVELS: { key: Level; label: string; hint: string }[] = [
  { key: 'beginner', label: 'مبتدئ', hint: 'أقل من سنة تمرين' },
  { key: 'intermediate', label: 'متوسط', hint: 'من سنة لـ ٣ سنين' },
  { key: 'advanced', label: 'متقدم', hint: 'أكتر من ٣ سنين' }
]

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)
  const [days, setDays] = useState(2)
  const [level, setLevel] = useState<Level>('intermediate')
  const [height, setHeight] = useState(175)
  const [weight, setWeight] = useState(80)
  const [templateId, setTemplateId] = useState<string>('')
  const [saving, setSaving] = useState(false)

  const rec = useMemo(() => recommendTemplate(days), [days])
  const chosen = templateId || rec.templateId
  const bmiValue = bmi(weight, height)
  const bmiInfo = bmiLabel(bmiValue)

  const finish = async () => {
    setSaving(true)
    const profile: Profile = {
      id: 'me',
      daysPerWeek: days,
      level,
      heightCm: height,
      weightKg: weight,
      createdAt: Date.now()
    }
    await db.profile.put(profile)
    await db.weights.put({ date: todayKey(), kg: weight })
    await db.plans.put(buildPlan(chosen, days))
    await ensureSettings()
    try {
      if (navigator.storage && navigator.storage.persist) await navigator.storage.persist()
    } catch {
      /* التخزين الدائم مش مدعوم */
    }
    setSaving(false)
    onDone()
  }

  return (
    <div className="onboarding">
      <div className="ob-progress" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={i <= step ? 'dot dot-on' : 'dot'} />
        ))}
      </div>

      {step === 0 && (
        <section className="ob-step">
          <h1>بتمرن كام يوم في الأسبوع؟</h1>
          <p className="muted">تقدر تغيرها بعدين من الخطة.</p>
          <div className="chip-row">
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <button key={d} type="button" className={`chip ${days === d ? 'chip-on' : ''}`} onClick={() => setDays(d)}>
                {d} {d === 1 ? 'يوم' : 'أيام'}
              </button>
            ))}
          </div>
          <h2 className="mt">مستواك؟</h2>
          <div className="stack">
            {LEVELS.map((l) => (
              <button
                key={l.key}
                type="button"
                className={`option ${level === l.key ? 'option-on' : ''}`}
                onClick={() => setLevel(l.key)}
              >
                <span>{l.label}</span>
                <small className="muted">{l.hint}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="ob-step">
          <h1>بياناتك</h1>
          <p className="muted">هنستخدمها في حساب مؤشر كتلة الجسم ومتابعة الوزن.</p>
          <div className="card">
            <Stepper label="الطول (سم)" value={height} onChange={setHeight} step={1} min={120} max={230} suffix="سم" />
            <Stepper label="الوزن (كجم)" value={weight} onChange={setWeight} step={0.5} min={30} max={300} suffix="كجم" decimals />
          </div>
          <div className="card bmi-card">
            <div>
              <span className="muted">مؤشر كتلة الجسم</span>
              <strong className="big-number">{bmiValue}</strong>
            </div>
            <span className={`pill pill-${bmiInfo.tone}`}>{bmiInfo.label}</span>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="ob-step">
          <h1>الخطة المقترحة</h1>
          <div className="card rec-card">
            <span className="pill pill-accent">مقترح لك</span>
            <h3>{TEMPLATES.find((t) => t.id === rec.templateId)?.name}</h3>
            <p className="muted">{rec.reason}</p>
          </div>
          <p className="muted">أو اختار خطة تانية:</p>
          <div className="stack">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`option ${chosen === t.id ? 'option-on' : ''}`}
                onClick={() => setTemplateId(t.id)}
              >
                <span>
                  {t.name} {t.id === rec.templateId && <em className="muted">(المقترحة)</em>}
                </span>
                <small className="muted">{t.blurb}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="ob-actions">
        {step > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
            رجوع
          </button>
        )}
        {step < 2 ? (
          <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}>
            كمان
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={finish} disabled={saving}>
            <IconCheck width={18} height={18} /> {saving ? 'بيتظبط...' : 'يلا نبدأ'}
          </button>
        )}
      </div>
    </div>
  )
}
