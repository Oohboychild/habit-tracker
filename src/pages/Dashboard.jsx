import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, Trophy, CheckCircle2, ListChecks } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import { useApp } from '../context/AppContext.jsx'
import { toDateKey, formatDisplayDate } from '../utils/dates.js'
import { isScheduledOn } from '../utils/constants.js'
import {
  getCurrentStreak,
  getLongestStreak,
  getCompletionRate,
} from '../services/streakService.js'
import { getPreferences } from '../utils/preferences.js'
import TodayTracker from '../components/habits/TodayTracker.jsx'

export default function Dashboard() {
  const { habits, completions } = useApp()
  const navigate = useNavigate()

  const today = new Date()
  const todayKey = toDateKey(today)
  const displayName = getPreferences().displayName

  const completionsByHabit = useMemo(() => {
    const map = new Map()
    for (const c of completions) {
      if (!map.has(c.habitId)) map.set(c.habitId, [])
      map.get(c.habitId).push(c)
    }
    return map
  }, [completions])

  const scheduledToday = useMemo(
    () => habits.filter((h) => isScheduledOn(h, today) && h.startDate <= todayKey),
    [habits, today, todayKey]
  )

  const completedToday = useMemo(() => {
    const doneIds = new Set(
      completions.filter((c) => c.date === todayKey).map((c) => c.habitId)
    )
    return scheduledToday.filter((h) => doneIds.has(h.id)).length
  }, [scheduledToday, completions, todayKey])

  const pct =
    scheduledToday.length === 0
      ? 0
      : Math.round((completedToday / scheduledToday.length) * 100)

  const { bestCurrentStreak, bestLongestStreak, avgRate } = useMemo(() => {
    let bestCurrent = 0
    let bestLongest = 0
    let rateSum = 0
    for (const h of habits) {
      const list = completionsByHabit.get(h.id) || []
      bestCurrent = Math.max(bestCurrent, getCurrentStreak(h, list, today))
      bestLongest = Math.max(bestLongest, getLongestStreak(h, list, today))
      rateSum += getCompletionRate(h, list, today)
    }
    return {
      bestCurrentStreak: bestCurrent,
      bestLongestStreak: bestLongest,
      avgRate: habits.length === 0 ? 0 : Math.round((rateSum / habits.length) * 100),
    }
  }, [habits, completionsByHabit, today])

  const stats = [
    { label: 'Active habits', value: habits.length, icon: ListChecks, color: 'text-brand-600' },
    {
      label: 'Completed today',
      value: `${completedToday}/${scheduledToday.length}`,
      icon: CheckCircle2,
      color: 'text-emerald-600',
    },
    {
      label: 'Best current streak',
      value: `${bestCurrentStreak} ${bestCurrentStreak === 1 ? 'day' : 'days'}`,
      icon: Flame,
      color: 'text-amber-600',
    },
    {
      label: 'Longest streak ever',
      value: `${bestLongestStreak} ${bestLongestStreak === 1 ? 'day' : 'days'}`,
      icon: Trophy,
      color: 'text-purple-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {displayName ? `Welcome back, ${displayName}` : 'Dashboard'}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {formatDisplayDate(today)} · {pct}% of today's habits complete
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label} className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {s.label}
                </p>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <p className="text-2xl font-semibold mt-2">{s.value}</p>
            </Card>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <TodayTracker initialDateKey={todayKey} />
        </div>
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Overall consistency
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Average completion rate across active habits
            </p>
          </div>
          <div className="mt-4">
            <p className="text-4xl font-semibold">{avgRate}%</p>
            <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-brand-600 transition-all" style={{ width: `${avgRate}%` }} />
            </div>
          </div>
        </Card>
      </div>

      {habits.length === 0 && (
        <Card className="p-5 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No habits yet.{' '}
            <button
              onClick={() => navigate('/habits')}
              className="text-brand-600 hover:underline font-medium"
            >
              Create your first habit
            </button>
          </p>
        </Card>
      )}
    </div>
  )
}