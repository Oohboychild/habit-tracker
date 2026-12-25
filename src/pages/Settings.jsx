import { useEffect, useRef, useState } from 'react'
import {
  Download,
  Upload,
  Trash2,
  User,
  Palette,
  Database,
  Check,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Modal from '../components/ui/Modal.jsx'
import { Input } from '../components/ui/Input.jsx'
import { useApp } from '../context/AppContext.jsx'
import { useTheme } from '../hooks/useTheme.js'
import { getPreferences, savePreferences } from '../utils/preferences.js'
import {
  exportData,
  importDataFromFile,
  clearAllData,
} from '../services/exportService.js'
import { seedIfEmpty } from '../db/seed.js'

export default function Settings() {
  const { habits, completions } = useApp()
  const { theme, setThemeMode } = useTheme()

  const [displayName, setDisplayName] = useState('')
  const [savedName, setSavedName] = useState(false)

  const [importing, setImporting] = useState(false)
  const [importMessage, setImportMessage] = useState('')
  const [exporting, setExporting] = useState(false)

  const [confirmClear, setConfirmClear] = useState(false)
  const [clearing, setClearing] = useState(false)

  const fileInputRef = useRef(null)

  useEffect(() => {
    const prefs = getPreferences()
    setDisplayName(prefs.displayName || '')
  }, [])

  const handleSaveName = () => {
    const prefs = getPreferences()
    savePreferences({ ...prefs, displayName: displayName.trim() })
    setSavedName(true)
    setTimeout(() => setSavedName(false), 1500)
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportData()
    } finally {
      setExporting(false)
    }
  }

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setImportMessage('')
    try {
      const res = await importDataFromFile(file)
      setImportMessage(
        `Imported ${res.habits} habit${res.habits === 1 ? '' : 's'} and ${
          res.completions
        } completion${res.completions === 1 ? '' : 's'}.`
      )
    } catch (err) {
      setImportMessage(`Error: ${err.message}`)
    } finally {
      setImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleClearAll = async () => {
    setClearing(true)
    try {
      await clearAllData()
      setConfirmClear(false)
    } finally {
      setClearing(false)
    }
  }

  const handleLoadDemo = async () => {
    await seedIfEmpty()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Manage your profile, theme, and data.
        </p>
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Profile
          </h3>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <Input
            label="Display name"
            placeholder="How should we greet you?"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            containerClassName="flex-1"
          />
          <Button onClick={handleSaveName} variant="secondary">
            {savedName ? (
              <>
                <Check className="w-4 h-4" /> Saved
              </>
            ) : (
              'Save'
            )}
          </Button>
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Appearance
          </h3>
        </div>
        <div className="grid grid-cols-3 gap-2 max-w-md">
          {[
            { value: 'light', label: 'Light', icon: Sun },
            { value: 'dark', label: 'Dark', icon: Moon },
            { value: 'system', label: 'System', icon: Monitor },
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setThemeMode(value)}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-medium transition-colors ${
                theme === value
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Data
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="secondary"
            leftIcon={Download}
            onClick={handleExport}
            isLoading={exporting}
          >
            Export to JSON
          </Button>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              id="import-file"
            />
            <Button
              variant="secondary"
              leftIcon={Upload}
              onClick={() => fileInputRef.current?.click()}
              isLoading={importing}
            >
              Import from JSON
            </Button>
          </div>

          <Button
            variant="secondary"
            onClick={handleLoadDemo}
            disabled={habits.length > 0}
          >
            Load demo data
          </Button>
        </div>

        {importMessage && (
          <p
            className={`text-sm ${
              importMessage.startsWith('Error')
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {importMessage}
          </p>
        )}

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Current database: {habits.length} active habit
            {habits.length === 1 ? '' : 's'}, {completions.length} completion
            {completions.length === 1 ? '' : 's'}.
          </p>
          <Button
            variant="danger"
            leftIcon={Trash2}
            onClick={() => setConfirmClear(true)}
          >
            Clear all data
          </Button>
        </div>
      </Card>

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all data?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmClear(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClearAll} isLoading={clearing}>
              Delete everything
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will permanently delete all habits, completions, and preferences.
          This cannot be undone.
        </p>
      </Modal>
    </div>
  )
}