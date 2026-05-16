'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/Misc'
import { Card } from '@/components/ui/Card'
import { AuthBranding } from '@/components/auth/AuthBranding'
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
    <div className="min-h-screen bg-gray-50 flex flex-col overflow-y-auto px-4 pt-8 pb-10">
      <AuthBranding className="mb-5 shrink-0" />

      <Card className="px-6 py-8" padded={false}>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">Reset Password</h2>
        <p className="text-sm text-gray-500 mb-6">Enter your username</p>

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
      </Card>
    </div>
  )
}
