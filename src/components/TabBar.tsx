import { IconChart, IconDumbbell, IconHome, IconPlan, IconSettings, IconTarget } from './Icons'

export type TabKey = 'home' | 'library' | 'plan' | 'challenges' | 'progress' | 'settings'

const TABS: { key: TabKey; label: string; Icon: typeof IconHome }[] = [
  { key: 'home', label: 'الرئيسية', Icon: IconHome },
  { key: 'library', label: 'التمارين', Icon: IconDumbbell },
  { key: 'plan', label: 'الخطة', Icon: IconPlan },
  { key: 'challenges', label: 'تحديات', Icon: IconTarget },
  { key: 'progress', label: 'التقدم', Icon: IconChart },
  { key: 'settings', label: 'الإعدادات', Icon: IconSettings }
]

export function TabBar({ active, onChange }: { active: TabKey; onChange: (t: TabKey) => void }) {
  return (
    <nav className="tabbar" aria-label="التنقل الرئيسي">
      {TABS.map(({ key, label, Icon }) => (
        <button
          key={key}
          type="button"
          className={`tab ${active === key ? 'tab-active' : ''}`}
          aria-current={active === key ? 'page' : undefined}
          onClick={() => onChange(key)}
        >
          <Icon width={21} height={21} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
