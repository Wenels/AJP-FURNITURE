import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/context/AuthContext'
import Button from '@/components/Button'
import Input from '@/components/Input'
import toast from 'react-hot-toast'

export default function SignUpPage() {
  const { signUp } = useAuthContext()
  const navigate   = useNavigate()

  const [form, setForm]   = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.confirm) return toast.error('Passwords do not match')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    const result = await signUp(form.email, form.password, form.fullName)
    setLoading(false)
    if (result.success) {
      toast.success('Account created — welcome!')
      navigate('/')
    } else {
      toast.error(result.error || 'Sign up failed')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ backgroundColor: 'var(--color-background)' }}>
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link to="/" className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>AJP Furniture</Link>
          <h1 className="mt-6 text-2xl font-bold">Create account</h1>
        </div>

        <div className="rounded-xl border p-6" style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full name" value={form.fullName}
              onChange={e => set('fullName', e.target.value)} required />
            <Input label="Email" type="email" value={form.email}
              onChange={e => set('email', e.target.value)} required />
            <Input label="Password" type="password" value={form.password}
              onChange={e => set('password', e.target.value)} required
              helperText="At least 6 characters" />
            <Input label="Confirm password" type="password" value={form.confirm}
              onChange={e => set('confirm', e.target.value)} required />
            <Button type="submit" isLoading={loading} className="w-full" size="lg">
              Create account
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm" style={{ color: 'var(--color-muted)' }}>
          Already have an account?{' '}
          <Link to="/auth/signin" className="font-medium hover:underline" style={{ color: 'var(--color-primary)' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
