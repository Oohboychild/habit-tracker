import { db, generateId } from '../db/database.js'
import { toDateKey } from '../utils/dates.js'
import { CATEGORIES } from '../utils/constants.js'

/**
 * Validates and normalizes habit input.
 * Throws Error with a user-friendly message if invalid.
 */
export function validateHabitInput(input) {
  const name = (input.name || '').trim()
  if (!name) throw new Error('Habit name is required.')
  if (name.length > 60) throw new Error('Habit name must be 60 characters or fewer.')

  const emoji = input.emoji?.trim() || '🎯'

  const categoryIds = new Set(CATEGORIES.map((c) => c.id))
  const category = categoryIds.has(input.category) ? input.category : 'other'

  const frequency = input.frequency || { type: 'daily' }
  if (frequency.type === 'weekly') {
    const days = Array.isArray(frequency.days)
      ? [...new Set(frequency.days)].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).sort()
      : []
    if (days.length === 0) {
      throw new Error('Select at least one weekday for weekly habits.')
    }
    return { name, emoji, category, frequency: { type: 'weekly', days } }
  }

  const target = Number(input.target)
  if (!Number.isFinite(target) || target <= 0) {
    throw new Error('Target must be a positive number.')
  }

  const startDate = input.startDate || toDateKey()

  return {
    name,
    emoji,
    category,
    frequency: { type: 'daily' },
    target,
    startDate,
    description: (input.description || '').trim(),
  }
}

/** Creates a new habit and returns it. */
export async function createHabit(input) {
  const clean = validateHabitInput(input)
  const habit = {
    id: generateId(),
    ...clean,
    target: Number(input.target) || 1,
    description: clean.description ?? '',
    archived: false,
    createdAt: new Date().toISOString(),
  }
  await db.habits.add(habit)
  return habit
}

/** Updates an existing habit by id. */
export async function updateHabit(id, input) {
  const clean = validateHabitInput(input)
  await db.habits.update(id, {
    ...clean,
    target: Number(input.target) || 1,
  })
  return { id, ...clean }
}

/** Permanently deletes a habit AND its completion history. */
export async function deleteHabit(id) {
  await db.transaction('rw', db.habits, db.completions, async () => {
    await db.completions.where('habitId').equals(id).delete()
    await db.habits.delete(id)
  })
}

/** Soft-deletes a habit (keeps history). */
export async function archiveHabit(id) {
  await db.habits.update(id, { archived: true })
}

/** Restores an archived habit. */
export async function unarchiveHabit(id) {
  await db.habits.update(id, { archived: false })
}