export const CATEGORIES = [
  { id: 'health', label: 'Health', color: 'green' },
  { id: 'fitness', label: 'Fitness', color: 'brand' },
  { id: 'learning', label: 'Learning', color: 'amber' },
  { id: 'productivity', label: 'Productivity', color: 'slate' },
  { id: 'personal', label: 'Personal development', color: 'rose' },
  { id: 'finance', label: 'Finance', color: 'green' },
  { id: 'other', label: 'Other', color: 'slate' },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

export const EMOJI_CHOICES = [
  '🏃', '💧', '📚', '🧘', '🥗', '💤', '✍️', '🎯',
  '💪', '🧠', '🌱', '☀️', '🚴', '🏊', '🎨', '💻',
]

export const WEEKDAYS = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
]

export function isScheduledOn(habit, date) {
  if (!habit?.frequency) return false
  if (habit.frequency.type === 'daily') return true
  if (habit.frequency.type === 'weekly') {
    const day = date.getDay()
    return Array.isArray(habit.frequency.days) && habit.frequency.days.includes(day)
  }
  return false
}