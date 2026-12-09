const AR_DAYS = ['الأحد', 'الاتنين', 'التلاتا', 'الأربع', 'الخميس', 'الجمعة', 'السبت']
const AR_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
]

export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function formatDateKey(key: string): string {
  const d = keyToDate(key)
  return `${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function shortDateKey(key: string): string {
  const d = keyToDate(key)
  return `${d.getDate()}/${d.getMonth() + 1}`
}

export function dayName(d: Date = new Date()): string {
  return AR_DAYS[d.getDay()]
}

export function daysBetween(a: number, b: number): number {
  return Math.floor((b - a) / 86400000)
}

export function clockText(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

export function durationText(ms: number): string {
  const mins = Math.round(ms / 60000)
  if (mins < 60) return `${mins} دقيقة`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h} ساعة و${m} دقيقة` : `${h} ساعة`
}
