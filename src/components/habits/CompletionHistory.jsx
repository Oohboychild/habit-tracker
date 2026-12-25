import { useMemo } from 'react'
import Card from '../ui/Card.jsx'
import { formatShortDate, fromDateKey } from '../../utils/dates.js'

/**
 * Small panel listing recent completions for a habit.
 * Props: completions (array for one habit), max (default 10).
 */
export default function CompletionHistory({ completions = [], max = 10 }) {
  const recent = useMemo(() => {
    return [...completions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, max)
  }, [completions, max])

  if (recent.length === 0) {
    return (
      <Card className="p-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No completions yet.
        </p>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        Recent completions
      </p>
      <ul className="space-y-1.5">
        {recent.map((c) => (
          <li
            key={c.id}
            className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300"
          >
            <span>{formatShortDate(fromDateKey(c.date))}</span>
            <span className="text-xs text-slate-400">{c.date}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}