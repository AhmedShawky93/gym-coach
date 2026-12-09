export function bmi(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm) return 0
  const m = heightCm / 100
  const v = weightKg / (m * m)
  return Math.round(v * 10) / 10
}

export type Tone = 'low' | 'normal' | 'high' | 'obese'

export interface BmiLabel {
  label: string
  tone: Tone
}

export function bmiLabel(value: number): BmiLabel {
  if (!value || value <= 0) return { label: 'محتاج بيانات', tone: 'normal' }
  if (value < 18.5) return { label: 'نقص في الوزن', tone: 'low' }
  if (value < 25) return { label: 'وزن طبيعي', tone: 'normal' }
  if (value < 30) return { label: 'زيادة في الوزن', tone: 'high' }
  if (value < 35) return { label: 'سمنة درجة أولى', tone: 'obese' }
  if (value < 40) return { label: 'سمنة درجة تانية', tone: 'obese' }
  return { label: 'سمنة مفرطة', tone: 'obese' }
}

export function healthyWeightRange(heightCm: number): { min: number; max: number } {
  const m = heightCm / 100
  return { min: Math.round(18.5 * m * m), max: Math.round(24.9 * m * m) }
}
