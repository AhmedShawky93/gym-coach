export type Muscle =
  | 'chest' | 'back' | 'lats' | 'shoulders' | 'biceps' | 'triceps'
  | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'abs' | 'traps' | 'lowerBack' | 'forearms'

export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'kettlebell' | 'other'

export type Level = 'beginner' | 'intermediate' | 'advanced'

export interface Exercise {
  id: string
  en: string
  ar: string
  primary: Muscle
  secondary: Muscle[]
  equipment: Equipment
  level: Level
  compound: boolean
  steps: string[]
  mistakes: string[]
  tip: string
}

export const MUSCLE_AR: Record<Muscle, string> = {
  chest: 'الصدر',
  back: 'وسط الظهر',
  lats: 'اللاتس',
  shoulders: 'الأكتاف',
  biceps: 'البايسبس',
  triceps: 'الترايسبس',
  quads: 'الفخذ الأمامي',
  hamstrings: 'الفخذ الخلفي',
  glutes: 'الجلوتس',
  calves: 'السمانة',
  abs: 'البطن',
  traps: 'الترابيس',
  lowerBack: 'أسفل الظهر',
  forearms: 'الساعد'
}

export const EQUIPMENT_AR: Record<Equipment, string> = {
  barbell: 'بار',
  dumbbell: 'دمبل',
  machine: 'جهاز',
  cable: 'كابل',
  bodyweight: 'وزن الجسم',
  kettlebell: 'كيتل بل',
  other: 'أخرى'
}

export const LEVEL_AR: Record<Level, string> = {
  beginner: 'مبتدئ',
  intermediate: 'متوسط',
  advanced: 'متقدم'
}
