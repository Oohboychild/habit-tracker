import { db, generateId } from '../db/database.js'
import { toDateKey } from '../utils/dates.js'

/**
 * Returns the completion record for a habit on a given date, or undefined.
 * Uses the compound [habitId+date] index — O(log n), not a table scan.
 */
export async function getCompletion(habitId, dateKey) {
  return db.completions.where('[habitId+date]').equals([habitId, dateKey]).first()
}

/** Returns all completions for a given date. */
export async function getCompletionsForDate(dateKey) {
  return db.completions.where('date').equals(dateKey).toArray()
}

/** Returns all completions for a given habit, sorted oldest→newest. */
export async function getCompletionsForHabit(habitId) {
  const rows = await db.completions.where('habitId').equals(habitId).toArray()
  return rows.sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Marks a habit complete for a date. Idempotent:
 * - If a completion exists, returns it (no duplicate).
 * - Otherwise creates one.
 */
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
    // Dexie throws ConstraintError if the compound index collides
    // (e.g. two rapid clicks). Treat as success and return existing.
    const again = await getCompletion(habitId, dateKey)
    if (again) return again
    throw err
  }
}

/** Removes the completion for a habit on a date, if any. */
export async function unmarkComplete(habitId, dateKey = toDateKey()) {
  const existing = await getCompletion(habitId, dateKey)
  if (!existing) return false
  await db.completions.delete(existing.id)
  return true
}

/** Toggles completion and returns { completed: boolean }. */
export async function toggleCompletion(habitId, dateKey = toDateKey()) {
  const existing = await getCompletion(habitId, dateKey)
  if (existing) {
    await db.completions.delete(existing.id)
    return { completed: false }
  }
  await markComplete(habitId, dateKey)
  return { completed: true }
}

/** Deletes all completions for a habit (used when deleting a habit). */
export async function clearCompletionsForHabit(habitId) {
  await db.completions.where('habitId').equals(habitId).delete()
}