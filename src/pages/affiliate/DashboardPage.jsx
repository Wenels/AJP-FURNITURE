import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuthContext } from '@/context/AuthContext'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/Button'
import Input from '@/components/Input'
import toast from 'react-hot-toast'

export default function AffiliateDashboardPage() {
  const { user }  = useAuthContext()
  const [affiliate, setAffiliate] = useState(null)
  const [loading, setLoading]     = useState(true)
  const [phone, setPhone]         = useState('')
  const [amount, setAmount]       = useState('')
  const [withdrawing, setWithdrawing] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase.from('affiliates').select('*').eq('user_id', user.id).single()
      .then(({ data }) => { setAffiliate(data); setLoading(false) })
  }, [user])

  async function handleWithdraw(e) {
    e.preventDefault()
    if (Number(amount) < 100) return toast.error('Minimum withdrawal is KES 100')
    if (!phone) return toast.error('Enter your M-Pesa phone number')
    setWithdrawing(true)
    const { error } = await supabase.from('affiliate_withdrawals').insert({
      affiliate_id: affiliate.id,
      amount:       Number(amount),
      mpesa_phone:  phone,
      status:       'requested',
    })
    if (error) toast.error(error.message)
    else toast.success('Withdrawal request submitted — funds within 24 hrs')
    setWithdrawing(false)
    setAmount(''); setPhone('')
  }

  if (loading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
    </div>
  )

  if (!affiliate) return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <p>You haven't joined the affiliate programme yet.</p>
    </div>
  )

  const tierColors = { bronze: 'text-amber-700 bg-amber-100', silver: 'text-gray-600 bg-gray-100',
    gold: 'text-yellow-700 bg-yellow-100', platinum: 'text-purple-700 bg-purple-100' }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Affiliate Dashboard</h1>
        <span className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${tierColors[affiliate.commission_tier]}`}>
          {affiliate.commission_tier}
        </span>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Total earnings', value: formatPrice(affiliate.total_earnings) },
          { label: 'Pending commissions', value: formatPrice(affiliate.pending_commissions) },
          { label: 'Total referrals', value: affiliate.total_referrals },
        ].map(s => (
          <div key={s.label} className="rounded-xl border p-5"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: 'var(--color-primary)' }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Referral code */}
      <div className="rounded-xl border p-5 mb-6"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <h2 className="font-semibold mb-3">Your referral code</h2>
        <div className="flex items-center gap-3">
          <code className="flex-1 rounded-lg border px-4 py-2 text-sm font-mono"
            style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)' }}>
            {affiliate.referral_code}
          </code>
          <Button variant="outline" onClick={() => {
            navigator.clipboard.writeText(affiliate.referral_code)
            toast.success('Copied!')
          }}>Copy</Button>
        </div>
      </div>

      {/* Withdraw */}
      <div className="rounded-xl border p-5"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <h2 className="font-semibold mb-4">Withdraw earnings</h2>
        <form onSubmit={handleWithdraw} className="space-y-4 max-w-sm">
          <Input label="Amount (KES)" type="number" min="100" value={amount}
            onChange={e => setAmount(e.target.value)} required helperText="Minimum KES 100" />
          <Input label="M-Pesa phone" type="tel" value={phone}
            onChange={e => setPhone(e.target.value)} required placeholder="07XXXXXXXX" />
          <Button type="submit" isLoading={withdrawing}>Request withdrawal</Button>
        </form>
      </div>
    </div>
  )
}
