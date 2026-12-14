import Card from '../components/ui/Card.jsx'
import { useApp } from '../context/AppContext.jsx'

export default function Dashboard() {
  const { habits, completions, seeding } = useApp()

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-1">
        Phase 4 DB check — will be replaced in Phase 8.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mt-6">
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Active habits</p>
          <p className="text-3xl font-semibold mt-1">{seeding ? '…' : habits.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total completion records
          </p>
          <p className="text-3xl font-semibold mt-1">
            {seeding ? '…' : completions.length}
          </p>
        </Card>
      </div>

      <Card className="p-5 mt-4">
        <p className="text-sm font-medium mb-2">Habits in DB</p>
        <ul className="text-sm space-y-1">
          {habits.map((h) => (
            <li key={h.id}>
              <span className="mr-2">{h.emoji}</span>
              {h.name}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}