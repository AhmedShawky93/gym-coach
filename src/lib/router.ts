import type { TabKey } from '../components/TabBar'

export type Overlay =
  | { kind: 'exercise'; id: string }
  | { kind: 'workout'; sessionId: number }
  | { kind: 'challenge'; id: string }
  | null

export interface Route {
  tab: TabKey
  overlay: Overlay
}

const STORAGE_KEY = 'gym-coach:route'
const TABS: TabKey[] = ['home', 'library', 'plan', 'challenges', 'progress', 'settings']

function isTab(value: string): value is TabKey {
  return (TABS as string[]).includes(value)
}

export function parseRoute(hash: string): Route | null {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (!parts.length || !isTab(parts[0])) return null
  const tab = parts[0]
  if (parts[1] === 'exercise' && parts[2]) {
    return { tab, overlay: { kind: 'exercise', id: decodeURIComponent(parts.slice(2).join('/')) } }
  }
  if (parts[1] === 'workout' && parts[2]) {
    const sessionId = Number(parts[2])
    if (Number.isFinite(sessionId)) return { tab, overlay: { kind: 'workout', sessionId } }
  }
  if (parts[1] === 'challenge' && parts[2]) {
    return { tab, overlay: { kind: 'challenge', id: decodeURIComponent(parts.slice(2).join('/')) } }
  }
  return { tab, overlay: null }
}

export function routeToHash(route: Route): string {
  const base = `#/${route.tab}`
  if (route.overlay?.kind === 'exercise') return `${base}/exercise/${encodeURIComponent(route.overlay.id)}`
  if (route.overlay?.kind === 'workout') return `${base}/workout/${route.overlay.sessionId}`
  if (route.overlay?.kind === 'challenge') return `${base}/challenge/${encodeURIComponent(route.overlay.id)}`
  return base
}

export function readRoute(): Route {
  const fromHash = parseRoute(window.location.hash)
  if (fromHash) return fromHash
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const fromSaved = parseRoute(`#/${saved}`)
      if (fromSaved) return fromSaved
    }
  } catch {
    /* storage blocked: fall through to home */
  }
  return { tab: 'home', overlay: null }
}

let firstSync = true

export function writeRoute(route: Route): void {
  const hash = routeToHash(route)
  try {
    if (window.location.hash !== hash) {
      if (firstSync) window.history.replaceState(null, '', hash)
      else window.history.pushState(null, '', hash)
    }
  } catch {
    window.location.hash = hash
  }
  firstSync = false
  try {
    window.localStorage.setItem(STORAGE_KEY, hash.replace(/^#\/?/, ''))
  } catch {
    /* storage blocked: the URL alone still carries the route */
  }
}

export function sameOverlay(a: Overlay, b: Overlay): boolean {
  if (a === b) return true
  if (!a || !b || a.kind !== b.kind) return false
  if (a.kind === 'exercise' && b.kind === 'exercise') return a.id === b.id
  if (a.kind === 'workout' && b.kind === 'workout') return a.sessionId === b.sessionId
  if (a.kind === 'challenge' && b.kind === 'challenge') return a.id === b.id
  return false
}

export function subscribeRoute(onChange: (route: Route) => void): () => void {
  const handler = () => onChange(readRoute())
  window.addEventListener('popstate', handler)
  window.addEventListener('hashchange', handler)
  return () => {
    window.removeEventListener('popstate', handler)
    window.removeEventListener('hashchange', handler)
  }
}
