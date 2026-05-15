'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ErrorMessage } from '@/components/ui/Misc'
import { sendOTP, verifyOTP } from '@/modules/auth/actions'

export default function LoginPage() {
  const router = useRouter()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSendOTP = () => {
    setError('')
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid phone number')
      return
    }
    startTransition(async () => {
      try {
        await sendOTP(phone)
        setStep('otp')
      } catch (e: any) {
        setError(e.message || 'Failed to send OTP')
      }
    })
  }

  const handleVerifyOTP = () => {
    setError('')
    if (otp.length !== 6) {
      setError('Please enter the 6-digit code')
      return
    }
    startTransition(async () => {
      try {
        const result = await verifyOTP(phone, otp)
        router.push(result.redirectTo)
      } catch (e: any) {
        setError(e.message || 'Invalid OTP. Please try again.')
      }
    })
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-8">
        <div className="w-16 h-16 rounded-2xl bg-brand-green/20 flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-brand-green" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white text-center mb-1">Dildar Welfare Foundation</h1>
        <p className="text-brand-muted text-sm text-center mb-1">دلدار ویلفیئر فاؤنڈیشن</p>
        <p className="text-brand-green/70 text-xs text-center mt-1">بفیضان نظر بابا دلدار</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-t-3xl px-6 pt-8 pb-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-1">
          {step === 'phone' ? 'Sign In' : 'Enter OTP'}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          {step === 'phone'
            ? 'Enter your registered phone number'
            : `We sent a 6-digit code to ${phone}`}
        </p>

        {error && <div className="mb-4"><ErrorMessage message={error} /></div>}

        {step === 'phone' ? (
          <div className="space-y-4">
            <Input
              label="Phone Number"
              type="tel"
              placeholder="03XX XXXXXXX"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendOTP()}
              hint="Pakistani number (03XX format)"
            />
            <Button fullWidth size="lg" onClick={handleSendOTP} loading={isPending}>
              Send OTP
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Input
              label="6-Digit Code"
              type="number"
              placeholder="123456"
              value={otp}
              onChange={e => setOtp(e.target.value.slice(0, 6))}
              onKeyDown={e => e.key === 'Enter' && handleVerifyOTP()}
              maxLength={6}
            />
            <Button fullWidth size="lg" onClick={handleVerifyOTP} loading={isPending}>
              Verify & Sign In
            </Button>
            <Button
              fullWidth
              variant="ghost"
              onClick={() => { setStep('phone'); setOtp(''); setError('') }}
            >
              Change number
            </Button>
          </div>
        )}

        <p className="text-xs text-center text-gray-400 mt-8">
          خدمت خلق — Service to Humanity
        </p>
      </div>
    </div>
  )
}
