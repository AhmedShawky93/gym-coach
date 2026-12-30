import type { Exercise, Muscle } from './types'
import { EX1 } from './ex1'
import { EX2 } from './ex2'
import { EX3 } from './ex3'
import { EX4 } from './ex4'
import { EX5 } from './ex5'

export const EXERCISES: Exercise[] = [...EX1, ...EX2, ...EX3, ...EX4, ...EX5]

// Exercises added without a photo pair in public/ex: the media block shows a placeholder.
const NO_IMAGE = new Set(['Dead_Hang', 'Dragon_Flag', 'Jumping_Jacks'])

export function hasImage(id: string): boolean {
  return !NO_IMAGE.has(id)
}

export const EX_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e])
)

export function getExercise(id: string): Exercise | undefined {
  return EX_BY_ID[id]
}

export function imageUrl(id: string, frame: 0 | 1): string {
  return `${import.meta.env.BASE_URL}ex/${id}/${frame}.jpg`
}

export function musclesCovered(): Muscle[] {
  const set = new Set<Muscle>()
  EXERCISES.forEach((e) => set.add(e.primary))
  return [...set]
}

export function sameMuscle(exerciseId: string, muscle: Muscle, exclude?: string): Exercise[] {
  return EXERCISES.filter((e) => e.primary === muscle && e.id !== exerciseId && e.id !== exclude)
}

export * from './types'
export { TEMPLATES, getTemplate, recommendTemplate } from './templates'
export type { PlanTemplate, TemplateDay, TemplateExercise } from './templates'
export { CHALLENGES, CHALLENGE_SOURCE, CHALLENGE_SOURCE_URL, getChallenge, targetText } from './challenges'
export type { Challenge, ChallengeMetric } from './challenges'
