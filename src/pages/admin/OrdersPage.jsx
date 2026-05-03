import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatPrice, formatDate, getStatusColor } from '@/lib/utils'
import Button from '@/components/Button'
import toast from 'react-hot-toast'

const ORDER_STATUSES = [
  'pending', 'paid', 'processing', 'out_for_delivery', 'delivered', 'cancelled', 'refunded',
]

export default function AdminOrdersPage() {
  const [orders, setOrders]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('all')
  const [updating, setUpdating] = useState(null)

  useEffect(() => { loadOrders() }, [filter])

  async function loadOrders() {
    setLoading(true)
    let q = supabase.from('orders')
      .select('*, users(email, full_name)')
      .order('created_at', { ascending: false })
    if (filter !== 'all') q = q.eq('status', filter)
    const { data } = await q
    setOrders(data || [])
    setLoading(false)
  }

  async function updateStatus(orderId, newStatus) {
    setUpdating(orderId)
    const { error } = await supabase.from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)
    if (error) toast.error(error.message)
    else {
      toast.success('Status updated')
      setOrders(prev =>
        prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
      )
    }
    setUpdating(null)
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Orders</h1>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', ...ORDER_STATUSES].map(s => (
          <button key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
              filter === s ? 'text-white' : 'border hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
            style={filter === s ? { backgroundColor: 'var(--color-primary)' } : { borderColor: 'var(--color-border)' }}>
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left" style={{ borderColor: 'var(--color-border)' }}>
                {['Order', 'Customer', 'Date', 'Amount', 'Status', 'Update status'].map(h => (
                  <th key={h} className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center" style={{ color: 'var(--color-muted)' }}>
                    No orders found.
                  </td>
                </tr>
              ) : orders.map(order => (
                <tr key={order.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="px-4 py-3 font-mono text-xs">{order.order_number}</td>
                  <td className="px-4 py-3">
                    <p>{order.users?.full_name || '—'}</p>
                    <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{order.users?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--color-muted)' }}>
                    {formatDate(order.created_at)}
                  </td>
                  <td className="px-4 py-3 font-medium">{formatPrice(order.total_amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={e => updateStatus(order.id, e.target.value)}
                      disabled={updating === order.id}
                      className="rounded-lg border px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] disabled:opacity-50"
                      style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}
                    >
                      {ORDER_STATUSES.map(s => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                      ))}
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
