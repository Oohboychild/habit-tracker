import { useEffect, useState } from 'react'
import Button from '../ui/Button.jsx'
import Modal from '../ui/Modal.jsx'
import { Input, Textarea } from '../ui/Input.jsx'
import { CATEGORIES, EMOJI_CHOICES, WEEKDAYS } from '../../utils/constants.js'
import { toDateKey } from '../../utils/dates.js'

const DEFAULT = {
  name: '',
  description: '',
  emoji: '🎯',
  category: 'personal',
  frequencyType: 'daily',
  frequencyDays: [],
  target: 1,
  startDate: toDateKey(),
}

function toFormState(habit) {
  if (!habit) return { ...DEFAULT, startDate: toDateKey() }
  return {
    name: habit.name || '',
    description: habit.description || '',
    emoji: habit.emoji || '🎯',
    category: habit.category || 'personal',
    frequencyType: habit.frequency?.type || 'daily',
    frequencyDays: habit.frequency?.days || [],
    target: habit.target || 1,
    startDate: habit.startDate || toDateKey(),
  }
}

export default function HabitForm({ open, onClose, habit, onSubmit }) {
  const [form, setForm] = useState(DEFAULT)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(toFormState(habit))
      setError('')
      setSaving(false)
    }
  }, [open, habit])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const toggleDay = (day) => {
    setForm((prev) => {
      const has = prev.frequencyDays.includes(day)
      return {
        ...prev,
        frequencyDays: has
          ? prev.frequencyDays.filter((d) => d !== day)
          : [...prev.frequencyDays, day],
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSubmit({
        name: form.name,
        description: form.description,
        emoji: form.emoji,
        category: form.category,
        frequency:
          form.frequencyType === 'weekly'
            ? { type: 'weekly', days: form.frequencyDays }
            : { type: 'daily' },
        target: Number(form.target) || 1,
        startDate: form.startDate,
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save habit.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={habit ? 'Edit habit' : 'New habit'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={saving}>
            {habit ? 'Save changes' : 'Create habit'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="text-sm text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 rounded-xl px-3 py-2">
            {error}
          </div>
        )}

        <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
          <Input
            label="Name"
            placeholder="e.g. Morning run"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            autoFocus
          />
          <div className="w-24">
            <Input
              label="Emoji"
              value={form.emoji}
              onChange={(e) => set('emoji', e.target.value)}
              maxLength={4}
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Quick picks
          </p>
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_CHOICES.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => set('emoji', e)}
                className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border transition-colors ${
                  form.emoji === e
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <Textarea
          label="Description"
          placeholder="Why does this habit matter?"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
        />

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Target"
            type="number"
            min={1}
            value={form.target}
            onChange={(e) => set('target', e.target.value)}
            helper="e.g. 8 glasses, 10 pages"
          />
        </div>

        <div className="space-y-2">
          <p className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Frequency
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={form.frequencyType === 'daily' ? 'primary' : 'secondary'}
              onClick={() => set('frequencyType', 'daily')}
            >
              Daily
            </Button>
            <Button
              type="button"
              size="sm"
              variant={form.frequencyType === 'weekly' ? 'primary' : 'secondary'}
              onClick={() => set('frequencyType', 'weekly')}
            >
              Specific days
            </Button>
          </div>

          {form.frequencyType === 'weekly' && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {WEEKDAYS.map((d) => {
                const active = form.frequencyDays.includes(d.value)
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => toggleDay(d.value)}
                    className={`h-8 px-3 rounded-xl text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {d.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <Input
          label="Start date"
          type="date"
          value={form.startDate}
          onChange={(e) => set('startDate', e.target.value)}
        />
      </form>
    </Modal>
  )
}