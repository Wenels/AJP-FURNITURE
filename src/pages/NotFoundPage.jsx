import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center px-4">
      <p className="text-8xl">🪑</p>
      <h1 className="text-4xl font-bold">404 — Page not found</h1>
      <p style={{ color: 'var(--color-muted)' }}>This page seems to have been carried off somewhere.</p>
      <Link
        to="/"
        className="mt-4 rounded-lg px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: 'var(--color-primary)' }}
      >
        Go home
      </Link>
    </div>
  )
}
