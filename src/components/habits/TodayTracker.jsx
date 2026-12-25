import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Check, CalendarDays } from 'lucide-react'
import Card from '../ui/Card.jsx'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import StreakBadge from './StreakBadge.jsx'
import { useApp } from '../../context/AppContext.jsx'
import { CATEGORY_MAP, isScheduledOn } from '../../utils/constants.js'
import {
  toDateKey,
  fromDateKey,
  getYesterday,
  getTomorrow,
  formatDisplayDate,
} from '../../utils/dates.js'
import { toggleCompletion } from '../../services/completionService.js'
import { getCurrentStreak } from '../../services/streakService.js'

export default function TodayTracker({ initialDateKey }) {
  const { habits, completions } = useApp()
  const [dateKey, setDateKey] = useState(initialDateKey || toDateKey())
  const [busyId, setBusyId] = useState(null)

  const todayKey = toDateKey()
  const isToday = dateKey === todayKey
  const date = useMemo(() => fromDateKey(dateKey), [dateKey])

  const scheduled = useMemo(() => {
    return habits
      .filter((h) => isScheduledOn(h, date))
      .filter((h) => h.startDate <= dateKey)
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [habits, date, dateKey])

  const completedByHabit = useMemo(() => {
    const map = new Map()
    for (const c of completions) {
      if (c.date === dateKey) map.set(c.habitId, c)
    }
    return map
  }, [completions, dateKey])

  const streakByHabit = useMemo(() => {
    const map = new Map()
    const byHabit = new Map()
    for (const c of completions) {
      if (!byHabit.has(c.habitId)) byHabit.set(c.habitId, [])
      byHabit.get(c.habitId).push(c)
    }
    for (const h of habits) {
      map.set(h.id, getCurrentStreak(h, byHabit.get(h.id) || []))
    }
    return map
  }, [habits, completions])

  const completedCount = scheduled.filter((h) => completedByHabit.has(h.id)).length
  const pct =
    scheduled.length === 0 ? 0 : Math.round((completedCount / scheduled.length) * 100)

  const handleToggle = async (habitId) => {
    setBusyId(habitId)
    try {
      await toggleCompletion(habitId, dateKey)
    } finally {
      setBusyId(null)
    }
  }

  const goPrev = () => setDateKey((k) => getYesterday(k))
  const goNext = () => setDateKey((k) => getTomorrow(k))

  return (
    <Card className="p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-slate-400" />
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {formatDisplayDate(date)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {scheduled.length === 0
                ? 'No habits scheduled'
                : `${completedCount} of ${scheduled.length} completed · ${pct}%`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="sm" onClick={goPrev} aria-label="Previous day">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant={isToday ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setDateKey(todayKey)}
          >
            Today
          </Button>
          <Button variant="secondary" size="sm" onClick={goNext} aria-label="Next day">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="mt-4 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div className="h-full bg-brand-600 transition-all" style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-4 space-y-2">
        {scheduled.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Nothing scheduled"
            description="No habits are due on this day. Try another date or add a habit."
          />
        ) : (
          scheduled.map((habit) => {
            const done = completedByHabit.has(habit.id)
            const category = CATEGORY_MAP[habit.category] || CATEGORY_MAP.other
            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => handleToggle(habit.id)}
                disabled={busyId === habit.id}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                  done
                    ? 'bg-brand-50 border-brand-200 dark:bg-brand-900/30 dark:border-brand-800'
                    : 'bg-white border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800'
                } ${busyId === habit.id ? 'opacity-60' : ''}`}
              >
                <span
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? 'bg-brand-600 border-brand-600 text-white'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                </span>
                <span className="text-xl shrink-0">{habit.emoji || '🎯'}</span>
                <span className="flex-1 min-w-0">
                  <span
                    className={`block text-sm font-medium truncate ${
                      done
                        ? 'text-brand-800 dark:text-brand-200 line-through'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {habit.name}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Target: {habit.target}
                  </span>
                </span>
                <div className="flex items-center gap-1.5">
                  <StreakBadge streak={streakByHabit.get(habit.id) || 0} />
                  <Badge color={category.color}>{category.label}</Badge>
                </div>
              </button>
            )
          })
        )}
      </div>
    </Card>
  )
}