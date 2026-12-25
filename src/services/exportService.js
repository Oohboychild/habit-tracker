import { db } from '../db/database.js'
import { getPreferences, savePreferences, clearPreferences } from '../utils/preferences.js'

export async function exportData() {
  const [habits, completions] = await Promise.all([
    db.habits.toArray(),
    db.completions.toArray(),
  ])
  const preferences = getPreferences()

  const payload = {
    app: 'habit-tracker',
    version: 1,
    exportedAt: new Date().toISOString(),
    habits,
    completions,
    preferences,
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `habit-tracker-backup-${date}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)

  return payload
}

export async function importDataFromFile(file) {
  if (!file) throw new Error('No file selected.')

  let text
  try {
    text = await file.text()
  } catch {
    throw new Error('Could not read the file.')
  }

  let payload
  try {
    payload = JSON.parse(text)
  } catch {
    throw new Error('File is not valid JSON.')
  }

  if (!payload || payload.app !== 'habit-tracker') {
    throw new Error('This file is not a Habit Tracker backup.')
  }
  if (!Array.isArray(payload.habits) || !Array.isArray(payload.completions)) {
    throw new Error('Backup is missing habits or completions.')
  }

  for (const h of payload.habits) {
    if (!h.id || !h.name) throw new Error('One or more habits are invalid.')
  }
  for (const c of payload.completions) {
    if (!c.id || !c.habitId || !c.date) {
      throw new Error('One or more completions are invalid.')
    }
  }

  await db.transaction('rw', db.habits, db.completions, async () => {
    await db.habits.clear()
    await db.completions.clear()
    if (payload.habits.length) await db.habits.bulkAdd(payload.habits)
    if (payload.completions.length) await db.completions.bulkAdd(payload.completions)
  })

  if (payload.preferences) {
    savePreferences(payload.preferences)
  }

  return {
    habits: payload.habits.length,
    completions: payload.completions.length,
  }
}

export async function clearAllData() {
  await db.habits.clear()
  await db.completions.clear()
  clearPreferences()
}