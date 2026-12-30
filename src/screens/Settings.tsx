import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state'
import { db, type Session, type SetLog } from '../db/db'
import { Stepper } from '../components/Stepper'
import { Sheet } from '../components/Sheet'
import { downloadJson, makeBackup, validateBackup, type BackupPayload } from '../lib/transfer'
import { canInstall, isStandalone, promptInstall } from '../lib/install'
import { todayKey } from '../lib/format'
import { IconCheck, IconDownload, IconUpload, IconWarn } from '../components/Icons'

export function Settings() {
  const { settings, profile, plan, weights, sessions } = useApp()
  const [pending, setPending] = useState<BackupPayload | null>(null)
  const [summary, setSummary] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (navigator.storage && navigator.storage.persisted) {
      navigator.storage.persisted().then(setPersisted).catch(() => setPersisted(null))
    }
  }, [])

  const setTheme = async (theme: 'dark' | 'light') => {
    await db.settings.update('app', { theme })
  }

  const exportAll = async () => {
    const setLogs = await db.setLogs.toArray()
    const challengeDays = await db.challengeDays.toArray()
    const payload = makeBackup({
      profile,
      weights,
      settings,
      plan,
      sessions,
      setLogs,
      challengeDays
    })
    downloadJson(payload, `gym-coach-backup-${todayKey()}.json`)
    await db.settings.update('app', { lastBackupAt: Date.now() })
    setMessage('النسخة اتنزلت على جهازك، وسجلنا إنك عملت باك أب النهارده.')
  }

  const pickFile = () => fileRef.current?.click()

  const onFile = async (file: File) => {
    setErrors([])
    setMessage('')
    const text = await file.text()
    const result = validateBackup(text)
    if (!result.ok || !result.data) {
      setErrors(result.errors)
      return
    }
    setPending(result.data)
    setSummary(result.summary || '')
  }

  const applyReplace = async (data: BackupPayload) => {
    await db.transaction('rw', [db.profile, db.weights, db.settings, db.plans, db.sessions, db.setLogs, db.challengeDays], async () => {
      await Promise.all([db.weights.clear(), db.sessions.clear(), db.setLogs.clear(), db.challengeDays.clear()])
      if (data.profile) await db.profile.put(data.profile)
      if (data.plan) await db.plans.put(data.plan)
      if (data.settings) await db.settings.put(data.settings)
      if (data.weights.length) await db.weights.bulkPut(data.weights)
      if (data.sessions.length) await db.sessions.bulkPut(data.sessions)
      if (data.setLogs.length) await db.setLogs.bulkPut(data.setLogs)
      if (data.challengeDays?.length) await db.challengeDays.bulkPut(data.challengeDays)
    })
    setPending(null)
    setMessage('تم استبدال البيانات بالنسخة الاحتياطية.')
  }

  const applyMerge = async (data: BackupPayload) => {
    const idMap = new Map<number, number>()
    for (const s of data.sessions) {
      const oldId = s.id
      const copy: Session = { date: s.date, dayName: s.dayName, startedAt: s.startedAt, finishedAt: s.finishedAt, status: s.status }
      const newId = await db.sessions.add(copy)
      if (oldId != null) idMap.set(oldId, newId)
    }
    const rows: SetLog[] = []
    data.setLogs.forEach((l) => {
      const mapped = idMap.get(l.sessionId)
      if (mapped == null) return
      rows.push({ ...l, id: `${mapped}|${l.exerciseId}|${l.setIndex}`, sessionId: mapped })
    })
    if (rows.length) await db.setLogs.bulkPut(rows)
    if (data.weights.length) await db.weights.bulkPut(data.weights)
    setPending(null)
    setMessage('تم دمج التمرينات والأوزان من النسخة.')
  }

  const resetAll = async () => {
    if (!window.confirm('هيتمسح كل حاجة: الملف الشخصي، الخطة، التمرينات، الأوزان. متأكد؟')) return
    await Promise.all([db.profile.clear(), db.weights.clear(), db.sessions.clear(), db.setLogs.clear(), db.plans.clear()])
    window.location.reload()
  }

  const install = async () => {
    const outcome = await promptInstall()
    if (outcome === 'unavailable') {
      setMessage('التثبيت مش متاح من المتصفح ده دلوقتي. في كروم: منيو ⋮ ثم "إضافة إلى الشاشة الرئيسية".')
    }
  }

  return (
    <div className="screen">
      <header className="page-head">
        <h1>الإعدادات</h1>
      </header>

      {message && (
        <div className="card info-card">
          <IconCheck width={18} height={18} />
          <p>{message}</p>
        </div>
      )}

      {errors.length > 0 && (
        <div className="card warn-card">
          <IconWarn width={18} height={18} />
          <div>
            <strong>الملف مش صالح</strong>
            <ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
          </div>
        </div>
      )}

      <section className="card">
        <h3>الشكل</h3>
        <div className="row-2">
          <button type="button" className={`option ${settings.theme === 'dark' ? 'option-on' : ''}`} onClick={() => setTheme('dark')}>
            <span>غامق (افتراضي)</span>
          </button>
          <button type="button" className={`option ${settings.theme === 'light' ? 'option-on' : ''}`} onClick={() => setTheme('light')}>
            <span>فاتح</span>
          </button>
        </div>
      </section>

      <section className="card">
        <h3>الراحة بين المجموعات</h3>
        <Stepper
          label="تمارين العزل (ثانية)"
          value={settings.restAccessory}
          onChange={(v) => db.settings.update('app', { restAccessory: Math.round(v) })}
          step={15}
          min={15}
          max={600}
          suffix="ث"
        />
        <Stepper
          label="التمارين المركبة (ثانية)"
          value={settings.restCompound}
          onChange={(v) => db.settings.update('app', { restCompound: Math.round(v) })}
          step={15}
          min={30}
          max={600}
          suffix="ث"
        />
        <label className="switch-row">
          <span>صوت تنبيه بسيط بعد الراحة</span>
          <input
            type="checkbox"
            checked={settings.beep}
            onChange={(e) => db.settings.update('app', { beep: e.target.checked })}
          />
        </label>
        <p className="muted small">الاهتزاز شغال دايماً لو الموبايل بيدعمه.</p>
      </section>

      <section className="card">
        <h3>النسخ الاحتياطي</h3>
        <p className="muted small">
          كل بياناتك على الموبايل بس. النسخة الاحتياطية ملف JSON تقدر ترجعه في أي وقت.
          {settings.lastBackupAt ? ` آخر نسخة: ${new Date(settings.lastBackupAt).toLocaleDateString('ar-EG')}` : ' لسه معملتش نسخة.'}
        </p>
        <button type="button" className="btn btn-primary btn-block" onClick={exportAll}>
          <IconDownload width={18} height={18} /> نزّل نسخة احتياطية
        </button>
        <button type="button" className="btn btn-ghost btn-block" onClick={pickFile}>
          <IconUpload width={18} height={18} /> استرجع من ملف
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void onFile(f)
            e.target.value = ''
          }}
        />
      </section>

      <section className="card">
        <h3>التطبيق</h3>
        <p className="muted small">
          {isStandalone() ? 'التطبيق مفتوح كتطبيق مثبّت.' : canInstall() ? 'ممكن تثبّت التطبيق على الشاشة الرئيسية.' : 'التثبيت بيظهر لما تفتح الموقع من كروم على الأندرويد.'}
        </p>
        <button type="button" className="btn btn-ghost btn-block" onClick={install}>ثبّت التطبيق</button>
        <p className="muted small">
          التخزين الدائم: {persisted === null ? 'مش معروف' : persisted ? 'مفعّل' : 'مش مفعّل — بياناتك ممكن تتمسح لو مسحت بيانات المتصفح.'}
        </p>
      </section>

      <section className="card">
        <h3>عن التطبيق</h3>
        <p className="muted small">
          مدرّب الجيم — تطبيق شخصي بيشتغل أوفلاين بالكامل، بدون حساب أو إعلانات.
          بيانات التمارين والصور من مجموعة free-exercise-db المفتوحة (Unlicense / ملكية عامة)، والترجمة والخطوات والأخطاء بالعربي مكتوبة مخصوص للتطبيق.
        </p>
        <button type="button" className="btn btn-danger btn-block" onClick={resetAll}>
          امسح كل البيانات
        </button>
      </section>

      <Sheet open={pending !== null} title="قبل ما نسترجع" onClose={() => setPending(null)}>
        {pending && (
          <div className="stack">
            <p>الملف فيه: {summary}</p>
            <p className="muted small">
              «استبدال» بيمسح اللي عندك دلوقتي ويحط اللي في الملف. «دمج» بيضيف تمرينات وأوزان الملف من غير ما يمسح حاجة.
            </p>
            <button type="button" className="btn btn-primary btn-block" onClick={() => applyMerge(pending)}>
              دمج مع البيانات الحالية
            </button>
            <button type="button" className="btn btn-danger btn-block" onClick={() => applyReplace(pending)}>
              استبدال كل البيانات
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => setPending(null)}>إلغاء</button>
          </div>
        )}
      </Sheet>
    </div>
  )
}
