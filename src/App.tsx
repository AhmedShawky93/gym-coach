import { useEffect, useState } from 'react'
import { db, DEFAULT_SETTINGS, type PlanDay, type Profile, type Session, type Settings, type UserPlan, type WeightEntry } from './db/db'
import { useLive } from './hooks/useLive'
import { AppContext } from './state'
import { Onboarding } from './screens/Onboarding'
import { Home } from './screens/Home'
import { Library } from './screens/Library'
import { ExerciseDetail } from './screens/ExerciseDetail'
import { Plan } from './screens/Plan'
import { Progress } from './screens/Progress'
import { Settings as SettingsScreen } from './screens/Settings'
import { ActiveWorkout } from './screens/ActiveWorkout'
import { Challenges, ChallengeDetail } from './screens/Challenges'
import { TabBar, type TabKey } from './components/TabBar'
import { createSessionLogs, lastPerformance, planForDate, startSession, type LastPerformance } from './lib/plan'
import { readRoute, sameOverlay, subscribeRoute, writeRoute, type Overlay, type Route } from './lib/router'
import './lib/install'

export function App() {
  const [initialRoute] = useState<Route>(() => readRoute())
  const [ready, setReady] = useState(false)
  const [tab, setTab] = useState<TabKey>(initialRoute.tab)
  const [overlay, setOverlay] = useState<Overlay>(initialRoute.overlay)

  const profile = useLive<Profile | null>(() => db.profile.get('me').then((v) => v ?? null), [], null)
  const settings = useLive<Settings>(() => db.settings.get('app').then((v) => v ?? DEFAULT_SETTINGS), [], DEFAULT_SETTINGS)
  const plan = useLive<UserPlan | null>(() => db.plans.get('plan').then((v) => v ?? null), [], null)
  const weights = useLive<WeightEntry[]>(() => db.weights.orderBy('date').toArray(), [], [])
  const sessions = useLive<Session[]>(
    () => db.sessions.toArray().then((rows) => rows.sort((a, b) => a.startedAt - b.startedAt)),
    [],
    []
  )

  useEffect(() => {
    db.profile
      .get('me')
      .then(() => setReady(true))
      .catch(() => setReady(true))
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', settings.theme === 'light' ? '#f4f6fb' : '#07070d')
  }, [settings.theme])

  // Keep the address bar in step with the screen that is showing, so a reload or a relaunch lands back here.
  useEffect(() => {
    writeRoute({ tab, overlay })
  }, [tab, overlay])

  // Back and forward move between the screens the user has visited.
  useEffect(
    () =>
      subscribeRoute((route) => {
        setTab(route.tab)
        setOverlay((current) => (sameOverlay(current, route.overlay) ? current : route.overlay))
      }),
    []
  )

  const active = sessions.filter((s) => s.status === 'active').sort((a, b) => b.startedAt - a.startedAt)[0] ?? null
  const today = planForDate(plan, new Date())

  const startDay = async (day: PlanDay) => {
    if (active && active.id != null) {
      setOverlay({ kind: 'workout', sessionId: active.id })
      return
    }
    const id = await startSession(day.name)
    const prefill = new Map<string, LastPerformance | null>()
    for (const e of day.exercises) {
      prefill.set(e.exerciseId, await lastPerformance(e.exerciseId))
    }
    await createSessionLogs(id, day, prefill)
    setOverlay({ kind: 'workout', sessionId: id })
  }

  const changeTab = (t: TabKey) => {
    setTab(t)
    window.scrollTo({ top: 0 })
  }

  const ctx = {
    ready,
    profile,
    settings,
    plan,
    weights,
    sessions,
    active,
    reload: () => undefined
  }

  if (!ready) {
    return (
      <div className="splash">
        <div className="splash-mark" aria-hidden="true" />
        <p>مدرّب الجيم</p>
      </div>
    )
  }

  return (
    <AppContext.Provider value={ctx}>
      {!profile ? (
        <Onboarding onDone={() => changeTab('home')} />
      ) : overlay?.kind === 'workout' ? (
        <ActiveWorkout sessionId={overlay.sessionId} onExit={() => setOverlay(null)} />
      ) : overlay?.kind === 'exercise' ? (
        <ExerciseDetail id={overlay.id} onBack={() => setOverlay(null)} />
      ) : overlay?.kind === 'challenge' ? (
        <ChallengeDetail
          id={overlay.id}
          onBack={() => setOverlay(null)}
          onOpenExercise={(id) => setOverlay({ kind: 'exercise', id })}
        />
      ) : (
        <>
          <main className="app-main">
            {tab === 'home' && (
              <Home
                today={today}
                onStart={() => (today.day ? startDay(today.day) : changeTab('plan'))}
                onResume={() => { if (active?.id != null) setOverlay({ kind: 'workout', sessionId: active.id }) }}
                onOpenExercise={(id) => setOverlay({ kind: 'exercise', id })}
                onGo={changeTab}
              />
            )}
            {tab === 'library' && <Library onOpen={(id) => setOverlay({ kind: 'exercise', id })} />}
            {tab === 'plan' && (
              <Plan onStartDay={startDay} onOpenExercise={(id) => setOverlay({ kind: 'exercise', id })} />
            )}
            {tab === 'challenges' && <Challenges onOpen={(id) => setOverlay({ kind: 'challenge', id })} />}
            {tab === 'progress' && <Progress />}
            {tab === 'settings' && <SettingsScreen />}
          </main>
          <TabBar active={tab} onChange={changeTab} />
        </>
      )}
    </AppContext.Provider>
  )
}
