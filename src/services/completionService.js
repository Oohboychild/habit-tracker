import { db, generateId } from '../db/database.js'
import { toDateKey } from '../utils/dates.js'

export async function getCompletion(habitId, dateKey) {
  return db.completions.where('[habitId+date]').equals([habitId, dateKey]).first()
}

export async function getCompletionsForDate(dateKey) {
  return db.completions.where('date').equals(dateKey).toArray()
}

export async function getCompletionsForHabit(habitId) {
  const rows = await db.completions.where('habitId').equals(habitId).toArray()
  return rows.sort((a, b) => a.date.localeCompare(b.date))
}

export async function markComplete(habitId, dateKey = toDateKey(), note = '') {
  const existing = await getCompletion(habitId, dateKey)
  if (existing) return existing

  const record = {
    id: generateId(),
    habitId,
    date: dateKey,
    completedAt: new Date().toISOString(),
    note,
  }

  try {
    await db.completions.add(record)
    return record
  } catch (err) {
    const again = await getCompletion(habitId, dateKey)
    if (again) return again
    throw err
  }
}

export async function unmarkComplete(habitId, dateKey = toDateKey()) {
  const existing = await getCompletion(habitId, dateKey)
  if (!existing) return false
  await db.completions.delete(existing.id)
  return true
}

export async function toggleCompletion(habitId, dateKey = toDateKey()) {
  const existing = await getCompletion(habitId, dateKey)
  if (existing) {
    await db.completions.delete(existing.id)
    return { completed: false }
  }
  await markComplete(habitId, dateKey)
  return { completed: true }
}

export async function clearCompletionsForHabit(habitId) {
  await db.completions.where('habitId').equals(habitId).delete()
}