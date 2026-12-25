import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import Card from '../ui/Card.jsx'

export default function WeeklyChart({ data = [] }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        Weekly completion
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
        Completed vs scheduled per day (last 7 days)
      </p>

      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #334155',
                background: '#0f172a',
                color: '#f1f5f9',
                fontSize: 12,
              }}
            />
            <Bar dataKey="scheduled" fill="#94a3b8" opacity={0.25} radius={[4, 4, 0, 0]} />
            <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}