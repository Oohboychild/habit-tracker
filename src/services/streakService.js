import { toDateKey, fromDateKey, getYesterday } from '../utils/dates.js'
import { isScheduledOn } from '../utils/constants.js'

export function getTotalCompletions(completions) {
  return completions.length
}

export function getCurrentStreak(habit, completions, today = new Date()) {
  if (!habit) return 0
  const completedDates = new Set(completions.map((c) => c.date))
  const startKey = habit.startDate

  let streak = 0
  let cursor = new Date(today)

  const todayKey = toDateKey(cursor)
  if (isScheduledOn(habit, cursor) && !completedDates.has(todayKey)) {
    cursor = fromDateKey(getYesterday(todayKey))
  }

  for (let i = 0; i < 3650; i++) {
    const key = toDateKey(cursor)
    if (key < startKey) break

    if (isScheduledOn(habit, cursor)) {
      if (completedDates.has(key)) {
        streak++
      } else {
        break
      }
    }
    cursor = fromDateKey(getYesterday(key))
  }

  return streak
}

export function getLongestStreak(habit, completions, today = new Date()) {
  if (!habit) return 0
  const completedDates = new Set(completions.map((c) => c.date))
  const startDate = fromDateKey(habit.startDate)
  const endKey = toDateKey(today)

  let longest = 0
  let current = 0
  let cursor = new Date(startDate)

  for (let i = 0; i < 3650; i++) {
    const key = toDateKey(cursor)
    if (key > endKey) break

    if (isScheduledOn(habit, cursor)) {
      if (completedDates.has(key)) {
        current++
        if (current > longest) longest = current
      } else {
        current = 0
      }
    }
    cursor = fromDateKey(
      toDateKey(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1))
    )
  }

  return longest
}

export function getCompletionRate(habit, completions, today = new Date()) {
  if (!habit) return 0
  const completedDates = new Set(completions.map((c) => c.date))
  const startDate = fromDateKey(habit.startDate)
  const endKey = toDateKey(today)

  let scheduled = 0
  let completed = 0
  let cursor = new Date(startDate)

  for (let i = 0; i < 3650; i++) {
    const key = toDateKey(cursor)
    if (key > endKey) break

    if (isScheduledOn(habit, cursor)) {
      scheduled++
      if (completedDates.has(key)) completed++
    }
    cursor = fromDateKey(
      toDateKey(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1))
    )
  }

  return scheduled === 0 ? 0 : completed / scheduled
}

export function getHabitStats(habit, completions, today = new Date()) {
  return {
    currentStreak: getCurrentStreak(habit, completions, today),
    longestStreak: getLongestStreak(habit, completions, today),
    totalCompletions: getTotalCompletions(completions),
    completionRate: getCompletionRate(habit, completions, today),
  }
}

export function getCompletedDateKeys(completions) {
  return completions.map((c) => c.date).sort()
}