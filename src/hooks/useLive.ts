import { useEffect, useState } from 'react'
import { liveQuery } from 'dexie'

export function useLive<T>(fn: () => Promise<T>, deps: unknown[], initial: T): T {
  const [value, setValue] = useState<T>(initial)
  useEffect(() => {
    const sub = liveQuery(fn).subscribe({
      next: (v) => setValue(v),
      error: (e) => console.error('live query failed', e)
    })
    return () => sub.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return value
}
