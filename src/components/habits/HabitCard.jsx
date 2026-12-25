import { Pencil, Archive, Trash2, RotateCcw } from 'lucide-react'
import Card from '../ui/Card.jsx'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import StreakBadge from './StreakBadge.jsx'
import { CATEGORY_MAP } from '../../utils/constants.js'

export default function HabitCard({
  habit,
  completionCount = 0,
  currentStreak = 0,
  onEdit,
  onArchive,
  onDelete,
  onUnarchive,
  archived = false,
}) {
  const category = CATEGORY_MAP[habit.category] || CATEGORY_MAP.other
  const scheduleLabel =
    habit.frequency?.type === 'weekly'
      ? habit.frequency.days
          .map((d) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d])
          .join(', ')
      : 'Daily'

  return (
    <Card className="p-4 flex items-start gap-4">
      <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl shrink-0">
        {habit.emoji || '🎯'}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
            {habit.name}
          </h3>
          <Badge color={category.color}>{category.label}</Badge>
          <StreakBadge streak={currentStreak} />
        </div>
        {habit.description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
            {habit.description}
          </p>
        )}
        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{scheduleLabel}</span>
          <span>·</span>
          <span>Target: {habit.target}</span>
          <span>·</span>
          <span>{completionCount} completions</span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {!archived && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit?.(habit)}
            aria-label={`Edit ${habit.name}`}
          >
            <Pencil className="w-4 h-4" />
          </Button>
        )}
        {archived ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onUnarchive?.(habit)}
            aria-label={`Restore ${habit.name}`}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onArchive?.(habit)}
            aria-label={`Archive ${habit.name}`}
          >
            <Archive className="w-4 h-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete?.(habit)}
          aria-label={`Delete ${habit.name}`}
          className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  )
}