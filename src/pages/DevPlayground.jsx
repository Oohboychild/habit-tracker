import { useState } from 'react'
import { Plus, Sparkles, Inbox, Trash2 } from 'lucide-react'
import Button from '../components/ui/Button.jsx'
import { Input, Textarea } from '../components/ui/Input.jsx'
import Badge from '../components/ui/Badge.jsx'
import Modal from '../components/ui/Modal.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Card from '../components/ui/Card.jsx'

export default function DevPlayground() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('bad-email')
  const [loading, setLoading] = useState(false)

  const onSimulate = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 1500)
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">UI Playground</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Temporary route for verifying primitives. Removed before production.
        </p>
      </div>

      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Buttons
        </h3>
        <div className="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button leftIcon={Plus}>With icon</Button>
          <Button rightIcon={Sparkles}>Sparkle</Button>
          <Button isLoading={loading} onClick={onSimulate}>
            {loading ? 'Loading…' : 'Simulate loading'}
          </Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Inputs
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Habit name"
            placeholder="Drink water"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error="Enter a valid email address"
          />
        </div>
        <Textarea
          label="Description"
          placeholder="Why does this habit matter?"
          helper="Optional"
        />
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Badges
        </h3>
        <div className="flex flex-wrap gap-2">
          <Badge color="brand">Health</Badge>
          <Badge color="green">Active</Badge>
          <Badge color="amber">Streak 7</Badge>
          <Badge color="rose">Archived</Badge>
          <Badge>Slate</Badge>
        </div>
      </Card>

      <Card className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Modal
        </h3>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Create habit"
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setOpen(false)}>Save</Button>
            </>
          }
        >
          <Input label="Name" placeholder="Read 10 pages" />
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">
            Press Escape or click the backdrop to close.
          </p>
        </Modal>
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
          EmptyState
        </h3>
        <EmptyState
          icon={Inbox}
          title="No habits yet"
          description="Create your first habit to start building streaks."
          action={
            <Button leftIcon={Plus} variant="secondary">
              Create habit
            </Button>
          }
        />
      </Card>
    </div>
  )
}