// Daily challenges Ahmed asked for, taken word for word from the workout posts on the
// "Stick to Growth" Facebook page (link he sent Dec 30, 2026). `quote` keeps the post's
// own words so the number in the app is traceable back to the source; `days` is only set
// where the post itself said #30daychallenge.

export type ChallengeMetric = 'reps' | 'seconds'

export interface Challenge {
  id: string
  ar: string
  exerciseId: string
  metric: ChallengeMetric
  target: number
  days?: number
  quote: string
}

export const CHALLENGE_SOURCE = 'صفحة Stick to Growth على فيسبوك'
export const CHALLENGE_SOURCE_URL = 'https://www.facebook.com/IammSto'

export const CHALLENGES: Challenge[] = [
  {
    id: 'dead-hang-60',
    ar: 'تعليق دقيقة كاملة',
    exerciseId: 'Dead_Hang',
    metric: 'seconds',
    target: 60,
    quote: 'What happens in 1 minute dead hang?'
  },
  {
    id: 'dragon-flag-10',
    ar: '10 دراجون فلاج',
    exerciseId: 'Dragon_Flag',
    metric: 'reps',
    target: 10,
    quote: '10 Dragon flag a day'
  },
  {
    id: 'hanging-leg-raise-30',
    ar: '30 رفع رجلين معلق',
    exerciseId: 'Hanging_Leg_Raise',
    metric: 'reps',
    target: 30,
    days: 30,
    quote: '30 HANGING LEG RAISES A DAY #30daychallenge'
  },
  {
    id: 'lunge-100',
    ar: '100 لانجز',
    exerciseId: 'Bodyweight_Walking_Lunge',
    metric: 'reps',
    target: 100,
    days: 30,
    quote: '100 LUNGES A DAY #30daychallenge'
  },
  {
    id: 'jump-squat-100',
    ar: '100 جمب سكوات',
    exerciseId: 'Freehand_Jump_Squat',
    metric: 'reps',
    target: 100,
    quote: '100 Jump Squats a Day'
  },
  {
    id: 'glute-bridge-50',
    ar: '50 جسر جلوتس',
    exerciseId: 'Butt_Lift_Bridge',
    metric: 'reps',
    target: 50,
    quote: '50 Glute Bridges a Day'
  },
  {
    id: 'jumping-jack-100',
    ar: '100 جامبينج جاك',
    exerciseId: 'Jumping_Jacks',
    metric: 'reps',
    target: 100,
    quote: '100 Jumping Jacks a DAY'
  },
  {
    id: 'push-up-40',
    ar: '40 بوش أب من غير ركب',
    exerciseId: 'Pushups',
    metric: 'reps',
    target: 40,
    quote: 'Push-up challenge — Do it with me, no knees allowed. 40 moves.'
  }
]

export function getChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id)
}

export function targetText(c: Challenge): string {
  return c.metric === 'seconds' ? `${c.target} ثانية في اليوم` : `${c.target} عدة في اليوم`
}
