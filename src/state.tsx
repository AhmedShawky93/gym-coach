import { createContext, useContext } from 'react'
import type { Profile, Session, Settings, UserPlan, WeightEntry } from './db/db'
import { DEFAULT_SETTINGS } from './db/db'

export interface AppData {
  ready: boolean
  profile: Profile | null
  settings: Settings
  plan: UserPlan | null
  weights: WeightEntry[]
  sessions: Session[]
  active: Session | null
  reload: () => void
}

export const AppContext = createContext<AppData>({
  ready: false,
  profile: null,
  settings: DEFAULT_SETTINGS,
  plan: null,
  weights: [],
  sessions: [],
  active: null,
  reload: () => {}
})

export function useApp(): AppData {
  return useContext(AppContext)
}
