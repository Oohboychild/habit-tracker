import { useMemo } from 'react'
import { BarChart3 } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import WeeklyChart from '../components/analytics/WeeklyChart.jsx'
import MonthlyChart from '../components/analytics/MonthlyChart.jsx'
import Heatmap from '../components/analytics/Heatmap.jsx'
import HabitRanking from '../components/analytics/HabitRanking.jsx'
import { useApp } from '../context/AppContext.jsx'
import {
  getDailySeries,
  getHabitPerformance,
  getHeatmapData,
} from '../services/analyticsService.js'

export default function Analytics() {
  const { habits, completions } = useApp()

  const completionsByHabit = useMemo(() => {
    const map = new Map()
    for (const c of completions) {
      if (!map.has(c.habitId)) map.set(c.habitId, [])
      map.get(c.habitId).push(c)
    }
    return map
  }, [completions])

  const weekly = useMemo(
    () => getDailySeries(habits, completions, 7),
    [habits, completions]
  )

  const monthly = useMemo(
    () => getDailySeries(habits, completions, 30),
    [habits, completions]
  )

  const heatmap = useMemo(
    () => getHeatmapData(habits, completions, 91),
    [habits, completions]
  )

  const performance = useMemo(
    () => getHabitPerformance(habits, completionsByHabit),
    [habits, completionsByHabit]
  )

  if (habits.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Analytics</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Insights from your habit history.
          </p>
        </div>
        <Card>
          <EmptyState
            icon={BarChart3}
            title="No data to analyze"
            description="Create a habit and start tracking to see charts."
          />
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Analytics</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Insights from your habit history.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <WeeklyChart data={weekly} />
        <MonthlyChart data={monthly} />
      </div>

      <HabitRanking performance={performance} />

      <Heatmap data={heatmap} />
    </div>
  )
}