import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatPrice, formatDate, getStatusColor } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function AdminAffiliatesPage() {
  const [affiliates, setAffiliates]   = useState([])
  const [withdrawals, setWithdrawals] = useState([])
  const [loading, setLoading]         = useState(true)
  const [tab, setTab]                 = useState('affiliates')
  const [updating, setUpdating]       = useState(null)

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    const [{ data: affs }, { data: wds }] = await Promise.all([
      supabase.from('affiliates')
        .select('*, users(email, full_name)')
        .order('created_at', { ascending: false }),
      supabase.from('affiliate_withdrawals')
        .select('*, affiliates(referral_code, users(email))')
        .order('created_at', { ascending: false }),
    ])
    setAffiliates(affs || [])
    setWithdrawals(wds || [])
    setLoading(false)
  }

  async function updateWithdrawalStatus(id, status) {
    setUpdating(id)
    const { error } = await supabase.from('affiliate_withdrawals')
      .update({ status, processed_at: status === 'completed' ? new Date().toISOString() : null })
      .eq('id', id)
    if (error) toast.error(error.message)
    else {
      toast.success('Withdrawal status updated')
      setWithdrawals(prev => prev.map(w => w.id === id ? { ...w, status } : w))
    }
    setUpdating(null)
  }

  async function toggleActive(aff) {
    setUpdating(aff.id)
    const { error } = await supabase.from('affiliates')
      .update({ is_active: !aff.is_active })
      .eq('id', aff.id)
    if (error) toast.error(error.message)
    else {
      toast.success(aff.is_active ? 'Affiliate deactivated' : 'Affiliate activated')
      setAffiliates(prev => prev.map(a => a.id === aff.id ? { ...a, is_active: !a.is_active } : a))
    }
    setUpdating(null)
  }

  const tierColors = {
    bronze:   'bg-amber-100 text-amber-700',
    silver:   'bg-gray-100 text-gray-700',
    gold:     'bg-yellow-100 text-yellow-700',
    platinum: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Affiliates</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b" style={{ borderColor: 'var(--color-border)' }}>
        {['affiliates', 'withdrawals'].map(t => (
          <button key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors -mb-px ${
              tab === t ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
        </div>
      ) : tab === 'affiliates' ? (
        <div className="rounded-xl border overflow-hidden"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left" style={{ borderColor: 'var(--color-border)' }}>
                {['Affiliate', 'Code', 'Tier', 'Earnings', 'Referrals', 'Status', ''].map(h => (
                  <th key={h} className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {affiliates.map(a => (
                <tr key={a.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{a.users?.full_name || '—'}</p>
                    <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{a.users?.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{a.referral_code}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tierColors[a.commission_tier]}`}>
                      {a.commission_tier}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{formatPrice(a.total_earnings)}</td>
                  <td className="px-4 py-3">{a.total_referrals}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${a.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {a.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(a)}
                      disabled={updating === a.id}
                      className={`text-xs hover:underline disabled:opacity-50 ${a.is_active ? 'text-red-500' : 'text-green-600'}`}
                    >
                      {a.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left" style={{ borderColor: 'var(--color-border)' }}>
                {['Affiliate', 'Phone', 'Amount', 'Requested', 'Status', 'Update'].map(h => (
                  <th key={h} className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center" style={{ color: 'var(--color-muted)' }}>
                    No withdrawal requests yet.
                  </td>
                </tr>
              ) : withdrawals.map(w => (
                <tr key={w.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="px-4 py-3">{w.affiliates?.users?.email || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{w.mpesa_phone}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(w.amount)}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-muted)' }}>{formatDate(w.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(w.status)}`}>
                      {w.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={w.status}
                      onChange={e => updateWithdrawalStatus(w.id, e.target.value)}
                      disabled={updating === w.id || w.status === 'completed'}
                      className="rounded-lg border px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] disabled:opacity-50"
                      style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}
                    >
                      <option value="requested">requested</option>
                      <option value="approved">approved</option>
                      <option value="completed">completed</option>
                      <option value="failed">failed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
