import { useMemo } from 'react'
import Card from '../ui/Card.jsx'
import { fromDateKey } from '../../utils/dates.js'

function getLevel(count, max) {
  if (count === 0) return 0
  if (max <= 1) return 4
  const ratio = count / max
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

const LEVEL_CLASSES = {
  0: 'bg-slate-100 dark:bg-slate-800',
  1: 'bg-brand-200 dark:bg-brand-900/60',
  2: 'bg-brand-400 dark:bg-brand-700',
  3: 'bg-brand-500 dark:bg-brand-500',
  4: 'bg-brand-600 dark:bg-brand-400',
}

export default function Heatmap({ data = [] }) {
  const { weeks, max } = useMemo(() => {
    const maxCount = Math.max(1, ...data.map((d) => d.count))
    const cells = data.map((d) => ({
      ...d,
      dayOfWeek: fromDateKey(d.date).getDay(),
    }))

    // Group into weeks (columns), starting Sunday
    const weeksArr = []
    let currentWeek = new Array(7).fill(null)

    for (const cell of cells) {
      if (currentWeek[cell.dayOfWeek] && cell.dayOfWeek === 0) {
        weeksArr.push(currentWeek)
        currentWeek = new Array(7).fill(null)
      }
      currentWeek[cell.dayOfWeek] = cell
    }
    if (currentWeek.some(Boolean)) weeksArr.push(currentWeek)

    return { weeks: weeksArr, max: maxCount }
  }, [data])

  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        Activity heatmap
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
        Last {data.length} days of habit completions
      </p>

      <div className="overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((cell, di) => (
                <div
                  key={di}
                  title={
                    cell
                      ? `${cell.date}: ${cell.count} completion${cell.count === 1 ? '' : 's'}`
                      : ''
                  }
                  className={`w-3 h-3 rounded-sm ${
                    cell ? LEVEL_CLASSES[getLevel(cell.count, max)] : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-3 text-xs text-slate-500 dark:text-slate-400">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`w-3 h-3 rounded-sm ${LEVEL_CLASSES[l]}`} />
        ))}
        <span>More</span>
      </div>
    </Card>
  )
}