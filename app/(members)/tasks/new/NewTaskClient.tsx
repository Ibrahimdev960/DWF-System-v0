'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { TopBar } from '@/components/shared/TopBar'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { createTask } from '@/modules/members/actions'

interface NewTaskPageProps {
  members: { id: string; full_name_en: string | null }[]
  campaigns: { id: string; title_en: string }[]
}

export default function NewTaskPageClient({ members, campaigns }: NewTaskPageProps) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      try {
        await createTask(new FormData(e.currentTarget))
        router.push('/members/tasks')
      } catch (err: any) {
        setError(err.message)
      }
    })
  }

  return (
    <div className="page-content px-4 pb-8">
      <TopBar title="Assign Task" backHref="/members/tasks" />
      <div className="pt-4">
        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Task Title" name="title" placeholder="e.g. Collect Zakat pledges from G-11" required />
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Description</label>
            <textarea
              name="description"
              rows={3}
              placeholder="Task details and instructions..."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/40 resize-none"
            />
          </div>
          <Select
            label="Assign To"
            name="assigned_to"
            placeholder="Select member"
            options={members.map(m => ({ value: m.id, label: m.full_name_en ?? 'Unnamed' }))}
          />
          <Select
            label="Link to Campaign (Optional)"
            name="campaign_id"
            placeholder="No campaign"
            options={campaigns.map(c => ({ value: c.id, label: c.title_en }))}
          />
          <Input label="Due Date" name="due_date" type="date" />
          <Button type="submit" fullWidth size="lg" loading={isPending}>Assign Task</Button>
        </form>
      </div>
    </div>
  )
}
