'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { requestPasswordReset } from '@/modules/auth/actions'

export default function ForgotPasswordPage() {
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!username.trim()) {
      setError('Enter your username')
      return
    }

    startTransition(async () => {
      try {
        await requestPasswordReset(username)
        setSent(true)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Could not send reset link')
      }
    })
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-8">
        <h1 className="text-xl font-bold text-white text-center mb-1">Reset Password</h1>
        <p className="text-brand-muted text-sm text-center">Enter your username</p>
      </div>

      <div className="bg-white rounded-t-3xl px-6 pt-8 pb-12">
        {sent ? (
          <div>
            <p className="text-sm text-gray-700 mb-6">
              If an account exists for that username, a reset link has been sent to the configured email channel.
            </p>
            <Link href="/login">
              <Button fullWidth size="lg">Back to Sign In</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <ErrorMessage message={error} />}
            <Input
              label="Username"
              type="text"
              autoComplete="username"
              placeholder="e.g. abdul.waheed"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
            <Button type="submit" fullWidth size="lg" loading={isPending}>
              Send Reset Link
            </Button>
            <Link href="/login" className="block text-center text-sm text-gray-500 hover:text-brand-green">
              Back to Sign In
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
