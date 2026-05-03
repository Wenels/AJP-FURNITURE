import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatPrice, formatDate, getStatusColor } from '@/lib/utils'

async function fetchStats() {
  const today = new Date().toISOString().split('T')[0]

  const [
    { data: todayOrders },
    { data: allOrders },
    { data: pending },
    { data: customers },
    { data: affiliates },
    { data: recent },
  ] = await Promise.all([
    supabase.from('orders').select('total_amount').eq('payment_status', 'completed').gte('created_at', today),
    supabase.from('orders').select('total_amount').eq('payment_status', 'completed'),
    supabase.from('orders').select('id').eq('status', 'pending'),
    supabase.from('users').select('id').eq('role', 'customer'),
    supabase.from('affiliates').select('id').eq('is_active', true),
    supabase.from('orders').select('*, users(email)').order('created_at', { ascending: false }).limit(8),
  ])

  return {
    todaysSales:    (todayOrders || []).reduce((s, o) => s + Number(o.total_amount), 0),
    totalRevenue:   (allOrders || []).reduce((s, o) => s + Number(o.total_amount), 0),
    ordersToday:    (todayOrders || []).length,
    pendingOrders:  (pending || []).length,
    totalCustomers: (customers || []).length,
    activeAffiliates: (affiliates || []).length,
    recentOrders:   recent || [],
  }
}

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats().then(s => { setStats(s); setLoading(false) })
  }, [])

  if (loading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
    </div>
  )

  const cards = [
    { label: "Today's sales",    value: formatPrice(stats.todaysSales),     sub: `${stats.ordersToday} orders` },
    { label: 'Total revenue',    value: formatPrice(stats.totalRevenue),    sub: 'All time' },
    { label: 'Pending orders',   value: stats.pendingOrders,                sub: 'Awaiting fulfilment' },
    { label: 'Total customers',  value: stats.totalCustomers,               sub: 'Registered accounts' },
    { label: 'Active affiliates', value: stats.activeAffiliates,            sub: 'In programme' },
  ]

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="rounded-xl border p-4"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{c.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: 'var(--color-primary)' }}>{c.value}</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{c.sub}</p>
          </div>
        ))}
      </div>

      <h2 className="font-semibold mb-4">Recent orders</h2>
      <div className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left" style={{ borderColor: 'var(--color-border)' }}>
              {['Order', 'Customer', 'Date', 'Status', 'Amount'].map(h => (
                <th key={h} className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.recentOrders.map(order => (
              <tr key={order.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                <td className="px-4 py-3 font-mono text-xs">{order.order_number}</td>
                <td className="px-4 py-3">{order.users?.email || '—'}</td>
                <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-muted)' }}>{formatDate(order.created_at)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium">{formatPrice(order.total_amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
