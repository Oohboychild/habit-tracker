import Card from '../ui/Card.jsx'

function RankRow({ item, tone }) {
  const pct = Math.round(item.rate * 100)
  const barColor =
    tone === 'best'
      ? 'bg-emerald-500'
      : tone === 'worst'
      ? 'bg-rose-500'
      : 'bg-brand-500'

  return (
    <div className="flex items-center gap-3">
      <span className="text-lg shrink-0">{item.emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
            {item.name}
          </p>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0">
            {pct}%
          </span>
        </div>
        <div className="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}

export default function HabitRanking({ performance = [] }) {
  const best = performance.slice(0, 3)
  const worst = [...performance].reverse().slice(0, 3)

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card className="p-5 space-y-3">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Best performing habits
        </p>
        {best.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No data yet.</p>
        ) : (
          best.map((item) => <RankRow key={item.id} item={item} tone="best" />)
        )}
      </Card>

      <Card className="p-5 space-y-3">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Most inconsistent habits
        </p>
        {worst.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No data yet.</p>
        ) : (
          worst.map((item) => <RankRow key={item.id} item={item} tone="worst" />)
        )}
      </Card>
    </div>
  )
}