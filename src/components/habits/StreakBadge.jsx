import { Flame } from 'lucide-react'

export default function StreakBadge({ streak = 0, className = '' }) {
  if (!streak) return null
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 ${className}`}
    >
      <Flame className="w-3 h-3" />
      {streak}
    </span>
  )
}