import { lastNDays, toDateKey, fromDateKey } from '../utils/dates.js'
import { isScheduledOn } from '../utils/constants.js'
import { getCompletionRate } from './streakService.js'

/**
 * Daily completion counts for the last N days.
 * Returns [{ date, label, completed, scheduled }]
 */
export function getDailySeries(habits, completions, days = 7, endDate = new Date()) {
  const dateKeys = lastNDays(days, endDate)
  const completionsByDate = new Map()
  for (const c of completions) {
    if (!completionsByDate.has(c.date)) completionsByDate.set(c.date, new Set())
    completionsByDate.get(c.date).add(c.habitId)
  }

  return dateKeys.map((key) => {
    const date = fromDateKey(key)
    const scheduled = habits.filter(
      (h) => isScheduledOn(h, date) && h.startDate <= key
    )
    const doneSet = completionsByDate.get(key) || new Set()
    const completed = scheduled.filter((h) => doneSet.has(h.id)).length
    return {
      date: key,
      label: key.slice(5), // MM-DD
      completed,
      scheduled: scheduled.length,
    }
  })
}

/**
 * Per-habit performance for the ranking lists.
 * Returns [{ id, name, emoji, rate (0..1), completions }]
 */
export function getHabitPerformance(habits, completionsByHabit, today = new Date()) {
  return habits
    .map((habit) => {
      const list = completionsByHabit.get(habit.id) || []
      return {
        id: habit.id,
        name: habit.name,
        emoji: habit.emoji || '🎯',
        rate: getCompletionRate(habit, list, today),
        completions: list.length,
      }
    })
    .sort((a, b) => b.rate - a.rate)
}

/**
 * Heatmap data: last N days with completion counts.
 * Returns [{ date, count }] oldest → newest.
 */
export function getHeatmapData(habits, completions, days = 91, endDate = new Date()) {
  const dateKeys = lastNDays(days, endDate)
  const completedByDate = new Map()
  for (const c of completions) {
    completedByDate.set(c.date, (completedByDate.get(c.date) || 0) + 1)
  }

  return dateKeys.map((key) => ({
    date: key,
    count: completedByDate.get(key) || 0,
  }))
}