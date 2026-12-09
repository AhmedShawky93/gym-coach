import type { Exercise } from './types'

export const EX4: Exercise[] = [
  {
    id: 'Barbell_Curl',
    en: 'Barbell Curl', ar: 'بايسبس بالبار', primary: 'biceps',
    secondary: ['forearms'], equipment: 'barbell', level: 'beginner', compound: false,
    steps: [
      'قف والبار في إيدك بمسكة عكسية بعرض الكتف.',
      'خلي كوعك جانب جسمك وثابت.',
      'ارفع البار لحد ما الكوع يقرب من أقصى ثني.',
      'نزّل ببطء لحد فرد الدراع.'
    ],
    mistakes: [
      'هز الجسم أو تقويس الظهر للرفع.',
      'تحريك الكوع لقدام.',
      'النزول السريع من غير تحكم.'
    ],
    tip: 'البار بيمنع الدوران، فلو حسيت بزقاق في الرسغ استخدم البار المتعرج (EZ).'
  },
  {
    id: 'Dumbbell_Bicep_Curl',
    en: 'Dumbbell Bicep Curl', ar: 'بايسبس بالدمبل', primary: 'biceps',
    secondary: ['forearms'], equipment: 'dumbbell', level: 'beginner', compound: false,
    steps: [
      'قف والدمبلز على جانبيك والكفين للقدام.',
      'لف الكف لفوق وانت بترفع الدمبل.',
      'ارفع لحد ما الكوع يبقى قريب من أقصى ثني.',
      'نزّل ببطء مع فتح الكف.'
    ],
    mistakes: [
      'استخدام زخم الجسم.',
      'تحريك الكوع.',
      'نطاق حركة قصير في النزول.'
    ],
    tip: 'جرّب تعمل الجزء النزول (السلبي) في ٣ ثواني، ده بيزود النتيجة بسرعة.'
  },
  {
    id: 'Hammer_Curls',
    en: 'Hammer Curls', ar: 'هامر كيرل', primary: 'biceps',
    secondary: ['forearms'], equipment: 'dumbbell', level: 'beginner', compound: false,
    steps: [
      'قف والدمبلز على جانبيك والكفين في وش بعض.',
      'ارفع الدمبل لفوق مع الحفاظ على المسكة المحايدة.',
      'ثبّت لحظة في الأعلى.',
      'نزّل ببطء.'
    ],
    mistakes: [
      'لف الكف في نص الحركة.',
      'هز الجسم.',
      'رفع الكوع لقدام.'
    ],
    tip: 'الهامر بيشغل العضلة العضدية والساعد، وبيدي سماكة للدراع.'
  },
  {
    id: 'Preacher_Curl',
    en: 'Preacher Curl', ar: 'بريتشر كيرل', primary: 'biceps',
    secondary: ['forearms'], equipment: 'barbell', level: 'beginner', compound: false,
    steps: [
      'اقعد على جهاز البريتشر وحط دراعك على الوسادة.',
      'امسك البار بمسكة عكسية.',
      'ارفع البار لفوق لحد الثني الكامل.',
      'نزّل ببطء لحد فرد الدراع تقريباً.'
    ],
    mistakes: [
      'فرد الدراع بسرعة وبقوة في النزول (خطر على الكوع).',
      'رفع الكوع عن الوسادة.',
      'استخدام وزن تقيل جداً.'
    ],
    tip: 'البريتشر بيمنع الغش، فالوزن لازم يبقى أقل من البايسبس العادي.'
  },
  {
    id: 'Concentration_Curls',
    en: 'Concentration Curls', ar: 'تركيز البايسبس', primary: 'biceps',
    secondary: [], equipment: 'dumbbell', level: 'beginner', compound: false,
    steps: [
      'اقعد على بنش وافتح رجلك وحط كوعك على الفخذ الداخلي.',
      'امسك الدمبل وسيب دراعك معلق.',
      'ارفع الدمبل لحد أقصى ثني.',
      'نزّل ببطء لحد الفرد الكامل.'
    ],
    mistakes: [
      'تحريك الكوع عن الفخذ.',
      'الحركة السريعة.',
      'رفع الجسم مع الوزن.'
    ],
    tip: 'تمرين عزل قوي، مناسب لآخر تمرين البايسبس لإحساس العضلة.'
  },
  {
    id: 'High_Cable_Curls',
    en: 'High Cable Curls', ar: 'بايسبس كابل عالي', primary: 'biceps',
    secondary: ['forearms'], equipment: 'cable', level: 'beginner', compound: false,
    steps: [
      'ظبط البكرة في أعلى الجهاز وامسك البار.',
      'قف في النص وخلي كوعك لفوق ومفتوح لجانبك.',
      'اسحب البار ناحية راسك.',
      'ارجع ببطء من غير ما تنزل كوعك.'
    ],
    mistakes: [
      'تحريك الكوع لتحت.',
      'استخدام الجسم في السحب.',
      'نطاق حركة قصير.'
    ],
    tip: 'الزاوية دي بتدي شد على البايسبس في وضع ممدود، فحاول تحس بالتمدد في النزول.'
  },
  {
    id: 'EZ-Bar_Curl',
    en: 'EZ-Bar Curl', ar: 'بايسبس بالبار المتعرج', primary: 'biceps',
    secondary: ['forearms'], equipment: 'barbell', level: 'beginner', compound: false,
    steps: [
      'امسك البار المتعرج من المناطق المايلة.',
      'خلي كوعك جانب جسمك وثابت.',
      'ارفع البار لحد الثني الكامل.',
      'نزّل ببطء.'
    ],
    mistakes: [
      'هز الجسم.',
      'رفع الكوع.',
      'الارتخاء في النزول.'
    ],
    tip: 'البار المتعرج أرحم على الرسغ من البار المستقيم.'
  },
  {
    id: 'Triceps_Pushdown',
    en: 'Triceps Pushdown', ar: 'ترايسبس كابل مستقيم', primary: 'triceps',
    secondary: [], equipment: 'cable', level: 'beginner', compound: false,
    steps: [
      'قف قدام البكرة العلوية وامسك البار بمسكة بعرض الكتف.',
      'خلي كوعك جانب جسمك وثابت.',
      'اضغط لتحت لحد فرد الكوع.',
      'ارجع ببطء لحد ما الكوع يبقى ٩٠ درجة.'
    ],
    mistakes: [
      'تحريك الكوع لقدام أو لورا.',
      'الميل بجسمك على الوزن.',
      'نطاق حركة قصير.'
    ],
    tip: 'خلي كتفك لورا ومثبت، والحركة كلها من الكوع.'
  },
  {
    id: 'Triceps_Pushdown_-_Rope_Attachment',
    en: 'Rope Triceps Pushdown', ar: 'ترايسبس كابل بالحبل', primary: 'triceps',
    secondary: [], equipment: 'cable', level: 'beginner', compound: false,
    steps: [
      'امسك الحبل بكفين والكوع جانب جسمك.',
      'اضغط لتحت وافتح طرفي الحبل في الآخر.',
      'خلي الكوع ثابت في مكانه.',
      'ارجع ببطء لحد الشد.'
    ],
    mistakes: [
      'تحريك الكوع.',
      'الميل بالجسم.',
      'سحب الحبل بالأكتاف.'
    ],
    tip: 'فتح الحبل في الآخر بيزود انقباض الترايسبس، فاستغل النقطة دي.'
  },
  {
    id: 'Close-Grip_Barbell_Bench_Press',
    en: 'Close-Grip Bench Press', ar: 'بنش ضيق للترايسبس', primary: 'triceps',
    secondary: ['chest', 'shoulders'], equipment: 'barbell', level: 'intermediate', compound: true,
    steps: [
      'نام على البنش وامسك البار بمسافة أضيق من الكتف.',
      'انزل بالبار لحد أسفل صدرك وخلي الكوع قريب من جسمك.',
      'ادفع لفوق مع الحفاظ على الكوع قريب.',
      'افرد الكوع في الآخر بدون قفل عنيف.'
    ],
    mistakes: [
      'مسكة ضيقة جداً بتزقّ الرسغ.',
      'فتح الكوع لجانبك فتبقى الحركة بنش صدر.',
      'إنزال البار بسرعة على الصدر.'
    ],
    tip: 'المسكة تكون بعرض الكتف تقريباً، والكوع قريب من الجسم.'
  },
  {
    id: 'Lying_Triceps_Press',
    en: 'Lying Triceps Extension (Skull Crusher)', ar: 'تمديد الترايسبس مستلقي', primary: 'triceps',
    secondary: [], equipment: 'barbell', level: 'intermediate', compound: false,
    steps: [
      'نام على بنش وامسك البار المتعرج فوق صدرك.',
      'لف الكوع وانزل البار ناحية جبهتك.',
      'ارجع لفرد الكوع من غير ما تحرك الدراع العلوي.',
      'خلي كوعك ثابت في مكانه.'
    ],
    mistakes: [
      'تحريك الكوع لورا.',
      'نزول البار على وشك.',
      'استخدام وزن تقيل وفرد الكوع بعنف.'
    ],
    tip: 'لو حسيت بزقاق في الكوع، استخدم الدمبل أو الكابل بدل البار.'
  },
  {
    id: 'Standing_Dumbbell_Triceps_Extension',
    en: 'Standing Dumbbell Triceps Extension', ar: 'تمديد الترايسبس بالدمبل', primary: 'triceps',
    secondary: [], equipment: 'dumbbell', level: 'beginner', compound: false,
    steps: [
      'قف وامسك دمبل واحد بكتفين فوق راسك.',
      'خلي كوعك قريب من راسك.',
      'انزل الدمبل ورا راسك بثني الكوع.',
      'ارجع لفرد الكوع من غير ما تحرك كتفك.'
    ],
    mistakes: [
      'فتح الكوع لجانبك.',
      'تقويس أسفل الظهر.',
      'نزول سريع.'
    ],
    tip: 'شد بطنك ومؤخرتك عشان تمنع تقويس الظهر مع الوزن.'
  },
  {
    id: 'Dips_-_Triceps_Version',
    en: 'Triceps Dips', ar: 'ديبس للترايسبس', primary: 'triceps',
    secondary: ['chest', 'shoulders'], equipment: 'bodyweight', level: 'intermediate', compound: true,
    steps: [
      'امسك المتوازيين وارفع نفسك وجسمك مستقيم.',
      'انزل بثني الكوع مع الحفاظ على الكوع قريب من جسمك.',
      'لحد ما الكوع يبقى ٩٠ درجة.',
      'ادفع لفوق لحد فرد الكوع.'
    ],
    mistakes: [
      'الميل لقدام فتبقى حركة صدر.',
      'فتح الكوع للبره.',
      'نزول أعمق من قدرة الكتف.'
    ],
    tip: 'لو صعب، استخدم جهاز مساعد أو شريط مقاومة.'
  },
  {
    id: 'Bench_Dips',
    en: 'Bench Dips', ar: 'ديبس على البنش', primary: 'triceps',
    secondary: ['chest', 'shoulders'], equipment: 'bodyweight', level: 'beginner', compound: true,
    steps: [
      'حط إيديك على البنش ورا ظهرك والأصابع للقدام.',
      'افرد رجلك لقدام.',
      'انزل بثني الكوع لحد ٩٠ درجة.',
      'ادفع لفوق لحد فرد الكوع.'
    ],
    mistakes: [
      'فتح الكوع للبره.',
      'نزول عميق جداً بيضغط على الكتف.',
      'رفع الجسم من الكتفين.'
    ],
    tip: 'حط رجلك على الأرض أقرب لجسمك عشان تسهلها، أو على بنش تاني لتصعّبها.'
  }
]
