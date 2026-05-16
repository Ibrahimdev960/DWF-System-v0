'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { updatePassword } from '@/modules/auth/actions'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    startTransition(async () => {
      try {
        await updatePassword(password)
        router.push('/login?reset=1')
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Could not update password')
      }
    })
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-8">
        <h1 className="text-xl font-bold text-white text-center mb-1">Set New Password</h1>
        <p className="text-brand-muted text-sm text-center">Choose a new password for your account</p>
      </div>

      <div className="bg-white rounded-t-3xl px-6 pt-8 pb-12">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <ErrorMessage message={error} />}
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
          />
          <Button type="submit" fullWidth size="lg" loading={isPending}>
            Save Password
          </Button>
          <Link href="/login" className="block text-center text-sm text-gray-500 hover:text-brand-green">
            Back to Sign In
          </Link>
        </form>
      </div>
    </div>
  )
}
