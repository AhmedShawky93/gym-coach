export interface SetLike {
  weight: number
  reps: number
}

export type SuggestionKind = 'first' | 'increase' | 'repeat' | 'low'

export interface Suggestion {
  kind: SuggestionKind
  weight: number
  text: string
  increment?: number
}

export function roundToStep(weight: number, step = 1.25): number {
  return Math.round(weight / step) * step
}

/**
 * Double progression: if every set reached the top of the rep range, add weight.
 * If any set missed the bottom of the range, keep the weight. Otherwise stay put.
 */
export function suggestNext(
  lastSets: SetLike[],
  repMin: number,
  repMax: number,
  small: boolean = false
): Suggestion {
  const done = lastSets.filter((s) => s.reps > 0)
  if (done.length === 0) {
    return { kind: 'first', weight: 0, text: 'أول مرة للتمرين ده، ابدأ بوزن تقدر تعمل بيه النطاق بسهولة.' }
  }
  const top = Math.max(...done.map((s) => s.weight))
  const increment = small ? 1.25 : 2.5
  const allTop = done.every((s) => s.reps >= repMax)
  if (allTop) {
    const next = roundToStep(top + increment)
    return {
      kind: 'increase',
      weight: next,
      increment,
      text: `وصلت أعلى النطاق في كل المجموعات. زوّد ${formatKg(increment)} كجم المرة الجاية وجرب ${formatKg(next)} كجم.`
    }
  }
  const anyLow = done.some((s) => s.reps < repMin)
  if (anyLow) {
    return {
      kind: 'low',
      weight: top,
      text: `فيه مجموعة نزلت تحت ${repMin} تكرار. كرر نفس الوزن (${formatKg(top)} كجم) وركز على الأداء.`
    }
  }
  return {
    kind: 'repeat',
    weight: top,
    text: `كمّل على ${formatKg(top)} كجم وزوّد التكرارات لحد أعلى النطاق (${repMax}).`
  }
}

export function formatKg(n: number): string {
  if (!Number.isFinite(n)) return '0'
  const rounded = Math.round(n * 100) / 100
  return Number.isInteger(rounded) ? String(rounded) : String(rounded)
}

/** Epley formula, rounded to 0.1 kg. */
export function estimate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0
  const value = reps === 1 ? weight : weight * (1 + reps / 30)
  return Math.round(value * 10) / 10
}

export function volumeOf(sets: SetLike[]): number {
  return sets.reduce((sum, s) => sum + s.weight * s.reps, 0)
}
