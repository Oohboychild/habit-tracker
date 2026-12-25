const KEY = 'habit-tracker-preferences'

const DEFAULT = {
  displayName: '',
  themeMode: 'system', // 'light' | 'dark' | 'system'
}

export function getPreferences() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT }
    const parsed = JSON.parse(raw)
    return { ...DEFAULT, ...parsed }
  } catch {
    return { ...DEFAULT }
  }
}

export function savePreferences(prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...DEFAULT, ...prefs }))
  } catch {
    // ignore quota errors
  }
}

export function clearPreferences() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}