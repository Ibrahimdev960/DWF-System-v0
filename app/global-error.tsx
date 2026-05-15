'use client'

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gray-50">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h1>
          <p className="text-sm text-gray-500 text-center mb-6 max-w-xs">{error.message}</p>
          <button
            onClick={reset}
            className="px-5 py-2.5 bg-brand-green text-brand-dark font-semibold rounded-xl"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  )
}
