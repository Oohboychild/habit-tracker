import { createContext, useEffect, useMemo, useState, useCallback } from 'react'
import {
  resolveInitialTheme,
  applyThemeToDocument,
  persistTheme,
  getSystemTheme,
} from '../utils/theme.js'
import { getPreferences, savePreferences } from '../utils/preferences.js'

export const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const prefs = getPreferences()
    if (prefs.themeMode === 'light' || prefs.themeMode === 'dark') return prefs.themeMode
    if (prefs.themeMode === 'system') return getSystemTheme()
    return resolveInitialTheme()
  })

  useEffect(() => {
    applyThemeToDocument(theme)
    persistTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const setThemeMode = useCallback((mode) => {
    const prefs = getPreferences()
    savePreferences({ ...prefs, themeMode: mode })
    if (mode === 'system') setTheme(getSystemTheme())
    else setTheme(mode)
  }, [])

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, setThemeMode, isDark: theme === 'dark' }),
    [theme, toggleTheme, setThemeMode]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}