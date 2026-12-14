import { db, generateId } from './database.js'
import { toDateKey, lastNDays } from '../utils/dates.js'

export async function seedIfEmpty() {
  const habitCount = await db.habits.count()
  if (habitCount > 0) return false

  const today = new Date()
  const startDate = toDateKey(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30)
  )

  const demoHabits = [
    {
      id: generateId(),
      name: 'Morning Run',
      description: 'Jog 3km before breakfast',
      emoji: '🏃',
      category: 'fitness',
      frequency: { type: 'daily' },
      target: 1,
      startDate,
      archived: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      name: 'Read 10 Pages',
      description: 'Read before bed',
      emoji: '📚',
      category: 'learning',
      frequency: { type: 'daily' },
      target: 10,
      startDate,
      archived: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      name: 'Drink Water',
      description: '2L per day',
      emoji: '💧',
      category: 'health',
      frequency: { type: 'daily' },
      target: 8,
      startDate,
      archived: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      name: 'Meditate',
      description: '10 minutes in the morning',
      emoji: '🧘',
      category: 'personal',
      frequency: { type: 'weekly', days: [1, 3, 5] },
      target: 10,
      startDate,
      archived: false,
      createdAt: new Date().toISOString(),
    },
  ]

  await db.habits.bulkAdd(demoHabits)

  const completions = []
  const days = lastNDays(30, today)

  for (const habit of demoHabits) {
    const scheduleDays =
      habit.frequency.type === 'daily'
        ? new Set([0, 1, 2, 3, 4, 5, 6])
        : new Set(habit.frequency.days)

    for (const dateKey of days) {
      const dayOfWeek = new Date(dateKey).getDay()
      if (!scheduleDays.has(dayOfWeek)) continue
      if (Math.random() < 0.7) {
        completions.push({
          id: generateId(),
          habitId: habit.id,
          date: dateKey,
          completedAt: `${dateKey}T08:00:00.000Z`,
          note: '',
        })
      }
    }
  }

  await db.completions.bulkAdd(completions)
  return true
}

export async function resetDatabase() {
  await db.habits.clear()
  await db.completions.clear()
  await seedIfEmpty()
}