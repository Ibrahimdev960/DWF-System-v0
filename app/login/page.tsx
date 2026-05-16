'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ErrorMessage } from '@/components/ui/Misc'
import { Card } from '@/components/ui/Card'
import { AuthBranding } from '@/components/auth/AuthBranding'
import { signInWithCredentials, signUpWithCredentials } from '@/modules/auth/actions'

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSignIn = () => {
    setError('')
    if (!username.trim() || !password) {
      setError('Enter username and password')
      return
    }
    startTransition(async () => {
      try {
        const result = await signInWithCredentials(username, password)
        router.push(result.redirectTo)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Sign in failed')
      }
    })
  }

  const handleSignUp = () => {
    setError('')
    if (!username.trim() || !password) {
      setError('Enter username and password')
      return
    }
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
        const result = await signUpWithCredentials(username, password)
        router.push(result.redirectTo)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Could not create account')
      }
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col overflow-y-auto px-4 pt-8 pb-10">
      <AuthBranding className="mb-5 shrink-0" />

      <Card className="flex-1 px-6 py-8" padded={false}>
        <h2 className="text-xl font-semibold text-gray-900 mb-1">
          {mode === 'signin' ? 'Sign In' : 'Create account'}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          {mode === 'signin'
            ? 'Username and password only'
            : 'Choose a username, then complete your profile'}
        </p>

        {error && (
          <div className="mb-4">
            <ErrorMessage message={error} />
          </div>
        )}

        <div className="space-y-4">
          <Input
            label="Username"
            type="text"
            name="username"
            autoComplete="username"
            placeholder="e.g. abdul.waheed"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (mode === 'signin' ? handleSignIn() : handleSignUp())}
            hint="Min. 3 characters — letters, numbers, . _ -"
          />
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (mode === 'signin' ? handleSignIn() : handleSignUp())}
          />
          {mode === 'signin' && (
            <div className="text-right -mt-2">
              <Link href="/forgot-password" className="text-xs text-brand-green hover:underline">
                Forgot password?
              </Link>
            </div>
          )}
          {mode === 'signup' && (
            <Input
              label="Confirm password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSignUp()}
            />
          )}
          <Button
            fullWidth
            size="lg"
            onClick={mode === 'signin' ? handleSignIn : handleSignUp}
            loading={isPending}
          >
            {mode === 'signin' ? 'Sign In' : 'Create account'}
          </Button>
          <Button
            fullWidth
            variant="ghost"
            type="button"
            onClick={() => {
              setError('')
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setConfirmPassword('')
            }}
          >
            {mode === 'signin' ? 'Need an account? Register' : 'Already have an account? Sign in'}
          </Button>
        </div>

        <p className="text-xs text-center text-gray-400 mt-8">
          خدمت خلق — Service to Humanity
        </p>
      </Card>
    </div>
  )
}
