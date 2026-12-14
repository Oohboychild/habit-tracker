import Dexie from 'dexie'

export const db = new Dexie('HabitTrackerDB')

db.version(1).stores({
  habits: 'id, archived, category, startDate',
  completions: 'id, habitId, date, [habitId+date]',
})

export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}