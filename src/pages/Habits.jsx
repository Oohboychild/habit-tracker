import { useMemo, useState } from 'react'
import { Plus, Search, ListChecks } from 'lucide-react'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Modal from '../components/ui/Modal.jsx'
import HabitForm from '../components/habits/HabitForm.jsx'
import HabitCard from '../components/habits/HabitCard.jsx'
import { useApp } from '../context/AppContext.jsx'
import {
  createHabit,
  updateHabit,
  deleteHabit,
  archiveHabit,
  unarchiveHabit,
} from '../services/habitService.js'
import { getCurrentStreak } from '../services/streakService.js'

export default function Habits() {
  const { habits, archivedHabits, completions } = useApp()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const completionCounts = useMemo(() => {
    const map = new Map()
    for (const c of completions) {
      map.set(c.habitId, (map.get(c.habitId) || 0) + 1)
    }
    return map
  }, [completions])

  const streakByHabit = useMemo(() => {
    const map = new Map()
    const byHabit = new Map()
    for (const c of completions) {
      if (!byHabit.has(c.habitId)) byHabit.set(c.habitId, [])
      byHabit.get(c.habitId).push(c)
    }
    for (const h of [...habits, ...archivedHabits]) {
      map.set(h.id, getCurrentStreak(h, byHabit.get(h.id) || []))
    }
    return map
  }, [habits, archivedHabits, completions])

  const filteredActive = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return habits
    return habits.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        (h.description || '').toLowerCase().includes(q)
    )
  }, [habits, query])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (habit) => {
    setEditing(habit)
    setFormOpen(true)
  }

  const handleSubmit = async (data) => {
    if (editing) await updateHabit(editing.id, data)
    else await createHabit(data)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    await deleteHabit(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Habits</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Create, edit, and organize your habits.
          </p>
        </div>
        <Button leftIcon={Plus} onClick={openCreate}>
          New habit
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search habits…"
          className="w-full h-10 pl-9 pr-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {filteredActive.length === 0 && archivedHabits.length === 0 ? (
        <Card>
          <EmptyState
            icon={ListChecks}
            title="No habits yet"
            description="Create your first habit to start building streaks."
            action={
              <Button leftIcon={Plus} onClick={openCreate}>
                Create habit
              </Button>
            }
          />
        </Card>
      ) : filteredActive.length === 0 ? (
        <Card>
          <EmptyState
            icon={Search}
            title="No matching habits"
            description="Try a different search term."
          />
        </Card>
      ) : (
        <div className="grid gap-3">
          {filteredActive.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              completionCount={completionCounts.get(habit.id) || 0}
              currentStreak={streakByHabit.get(habit.id) || 0}
              onEdit={openEdit}
              onArchive={async (h) => archiveHabit(h.id)}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {archivedHabits.length > 0 && (
        <div className="pt-2">
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">
            Archived ({archivedHabits.length})
          </h3>
          <div className="grid gap-3">
            {archivedHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                completionCount={completionCounts.get(habit.id) || 0}
                currentStreak={streakByHabit.get(habit.id) || 0}
                archived
                onUnarchive={async (h) => unarchiveHabit(h.id)}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        </div>
      )}

      <HabitForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        habit={editing}
        onSubmit={handleSubmit}
      />

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete habit?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will permanently delete <strong>{deleteTarget?.name}</strong> and
          all of its completion history. This cannot be undone.
        </p>
      </Modal>
    </div>
  )
}