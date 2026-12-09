export interface TemplateExercise {
  exerciseId: string
  sets: number
  repMin: number
  repMax: number
}

export interface TemplateDay {
  id: string
  name: string
  exercises: TemplateExercise[]
}

export interface PlanTemplate {
  id: string
  name: string
  blurb: string
  minDays: number
  maxDays: number
  days: TemplateDay[]
}

const ex = (exerciseId: string, sets: number, repMin: number, repMax: number): TemplateExercise => ({
  exerciseId, sets, repMin, repMax
})

export const TEMPLATES: PlanTemplate[] = [
  {
    id: 'full-body',
    name: 'فُل بودي (كل الجسم)',
    blurb: 'تمرين كامل للجسم في كل يوم، مناسب لو بتتمرن يومين أو تلاتة في الأسبوع.',
    minDays: 1,
    maxDays: 3,
    days: [
      {
        id: 'fb-a',
        name: 'اليوم أ — سكوات',
        exercises: [
          ex('Barbell_Squat', 3, 6, 10),
          ex('Barbell_Bench_Press_-_Medium_Grip', 3, 6, 10),
          ex('Bent_Over_Barbell_Row', 3, 8, 12),
          ex('Seated_Dumbbell_Press', 3, 8, 12),
          ex('Lying_Leg_Curls', 3, 10, 15),
          ex('Standing_Calf_Raises', 3, 12, 15),
          ex('Crunches', 3, 12, 20)
        ]
      },
      {
        id: 'fb-b',
        name: 'اليوم ب — رفيعة',
        exercises: [
          ex('Barbell_Deadlift', 3, 5, 8),
          ex('Barbell_Incline_Bench_Press_-_Medium_Grip', 3, 8, 12),
          ex('Wide-Grip_Lat_Pulldown', 3, 8, 12),
          ex('Leg_Press', 3, 10, 15),
          ex('Side_Lateral_Raise', 3, 12, 20),
          ex('Hammer_Curls', 3, 10, 15),
          ex('Triceps_Pushdown', 3, 10, 15)
        ]
      },
      {
        id: 'fb-c',
        name: 'اليوم ج — تنويع',
        exercises: [
          ex('Goblet_Squat', 3, 10, 15),
          ex('Dumbbell_Bench_Press', 3, 8, 12),
          ex('Seated_Cable_Rows', 3, 8, 12),
          ex('Romanian_Deadlift', 3, 8, 12),
          ex('Face_Pull', 3, 15, 20),
          ex('Dumbbell_Bicep_Curl', 3, 10, 15),
          ex('Dips_-_Triceps_Version', 3, 8, 12)
        ]
      }
    ]
  },
  {
    id: 'upper-lower',
    name: 'أعلى / أسفل',
    blurb: 'يوم للجزء العلوي ويوم للجزء السفلي، توازن كويس بين حجم التمرين والتعافي.',
    minDays: 2,
    maxDays: 4,
    days: [
      {
        id: 'ul-upper-a',
        name: 'أعلى أ',
        exercises: [
          ex('Barbell_Bench_Press_-_Medium_Grip', 4, 6, 10),
          ex('Bent_Over_Barbell_Row', 4, 6, 10),
          ex('Seated_Dumbbell_Press', 3, 8, 12),
          ex('Wide-Grip_Lat_Pulldown', 3, 8, 12),
          ex('Barbell_Curl', 3, 10, 12),
          ex('Triceps_Pushdown_-_Rope_Attachment', 3, 10, 15)
        ]
      },
      {
        id: 'ul-lower-a',
        name: 'أسفل أ',
        exercises: [
          ex('Barbell_Squat', 4, 6, 10),
          ex('Romanian_Deadlift', 3, 8, 12),
          ex('Leg_Press', 3, 10, 15),
          ex('Seated_Leg_Curl', 3, 10, 15),
          ex('Standing_Calf_Raises', 4, 12, 15),
          ex('Crunches', 3, 15, 20)
        ]
      },
      {
        id: 'ul-upper-b',
        name: 'أعلى ب',
        exercises: [
          ex('Barbell_Incline_Bench_Press_-_Medium_Grip', 4, 8, 12),
          ex('One-Arm_Dumbbell_Row', 4, 8, 12),
          ex('Side_Lateral_Raise', 3, 12, 20),
          ex('Cable_Crossover', 3, 12, 15),
          ex('Hammer_Curls', 3, 10, 15),
          ex('Lying_Triceps_Press', 3, 10, 12)
        ]
      },
      {
        id: 'ul-lower-b',
        name: 'أسفل ب',
        exercises: [
          ex('Barbell_Deadlift', 3, 5, 8),
          ex('Barbell_Hip_Thrust', 3, 8, 12),
          ex('Leg_Extensions', 3, 12, 15),
          ex('Lying_Leg_Curls', 3, 10, 15),
          ex('Seated_Calf_Raise', 4, 12, 20),
          ex('Cable_Crunch', 3, 12, 15)
        ]
      }
    ]
  },
  {
    id: 'ppl',
    name: 'دفع / سحب / رجل',
    blurb: 'تقسيم بيدّي كل مجموعة عضلية يوم كامل، ومناسب لو بتتمرن ٣ أيام أو أكتر.',
    minDays: 3,
    maxDays: 6,
    days: [
      {
        id: 'ppl-push',
        name: 'دفع (صدر وأكتاف وترايسبس)',
        exercises: [
          ex('Barbell_Bench_Press_-_Medium_Grip', 4, 6, 10),
          ex('Barbell_Incline_Bench_Press_-_Medium_Grip', 3, 8, 12),
          ex('Seated_Dumbbell_Press', 3, 8, 12),
          ex('Side_Lateral_Raise', 3, 12, 20),
          ex('Triceps_Pushdown', 3, 10, 15),
          ex('Dips_-_Triceps_Version', 3, 8, 12)
        ]
      },
      {
        id: 'ppl-pull',
        name: 'سحب (ظهر وبايسبس)',
        exercises: [
          ex('Pullups', 3, 6, 10),
          ex('Bent_Over_Barbell_Row', 4, 6, 10),
          ex('Seated_Cable_Rows', 3, 8, 12),
          ex('Face_Pull', 3, 15, 20),
          ex('Barbell_Curl', 3, 10, 12),
          ex('Hammer_Curls', 3, 10, 15)
        ]
      },
      {
        id: 'ppl-legs',
        name: 'رجل (فخذ وسمانة وبطن)',
        exercises: [
          ex('Barbell_Squat', 4, 6, 10),
          ex('Romanian_Deadlift', 3, 8, 12),
          ex('Leg_Press', 3, 10, 15),
          ex('Seated_Leg_Curl', 3, 10, 15),
          ex('Standing_Calf_Raises', 4, 12, 15),
          ex('Hanging_Leg_Raise', 3, 10, 15)
        ]
      }
    ]
  }
]

export function getTemplate(id: string): PlanTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id)
}

export interface Recommendation {
  templateId: string
  daysPerWeek: number
  reason: string
}

export function recommendTemplate(daysPerWeek: number): Recommendation {
  const d = Math.max(1, Math.min(6, Math.round(daysPerWeek)))
  if (d <= 2) {
    return {
      templateId: 'full-body',
      daysPerWeek: d,
      reason: 'مع يومين في الأسبوع، تمرين كل الجسم في كل مرة بيخلي كل عضلة تتشتغل مرتين، وده أفضل من إنك تقسم الجسم وتسيبه أسبوع كامل من غير شغل.'
    }
  }
  if (d === 3) {
    return {
      templateId: 'ppl',
      daysPerWeek: 3,
      reason: 'تلات أيام كفاية إنك تقسم دفع/سحب/رجل، فكل مجموعة عضلية تاخد يوم كامل ووقت تعافي كافي.'
    }
  }
  if (d <= 5) {
    return {
      templateId: 'upper-lower',
      daysPerWeek: d,
      reason: 'من ٤ لـ ٥ أيام، تقسيم أعلى/أسفل بيوازن بين حجم التمرين والتعافي، وكل مجموعة عضلية بتشتغل مرتين في الأسبوع.'
    }
  }
  return {
    templateId: 'ppl',
    daysPerWeek: 6,
    reason: '٦ أيام يعني إنك تعمل دفع/سحب/رجل مرتين في الأسبوع، وده بيوزع الحجم على أيام صغيرة بدل أيام طويلة.'
  }
}
