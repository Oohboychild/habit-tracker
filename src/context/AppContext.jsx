import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database.js'
import { seedIfEmpty } from '../db/seed.js'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [seeding, setSeeding] = useState(true)

  useEffect(() => {
    let mounted = true
    seedIfEmpty()
      .catch((err) => console.error('Seeding failed:', err))
      .finally(() => mounted && setSeeding(false))
    return () => {
      mounted = false
    }
  }, [])

  const habits = useLiveQuery(
    () => db.habits.filter((h) => !h.archived).toArray(),
    [],
    []
  )

  const archivedHabits = useLiveQuery(
    () => db.habits.filter((h) => h.archived).toArray(),
    [],
    []
  )

  const completions = useLiveQuery(() => db.completions.toArray(), [], [])

  const refresh = useCallback(() => {}, [])

  const value = { habits, archivedHabits, completions, seeding, refresh }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}