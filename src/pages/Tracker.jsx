import TodayTracker from '../components/habits/TodayTracker.jsx'

export default function Tracker() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Tracker</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Mark habits complete and browse past days.
        </p>
      </div>
      <TodayTracker />
    </div>
  )
}