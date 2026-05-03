import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuthContext } from '@/context/AuthContext'
import { formatPrice, formatDate, getStatusColor } from '@/lib/utils'

export default function OrdersPage() {
  const { user }    = useAuthContext()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    supabase.from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => { setOrders(data || []); setLoading(false) })
  }, [user])

  if (loading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">My orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-lg mb-4" style={{ color: 'var(--color-muted)' }}>No orders yet.</p>
          <Link to="/products" className="text-[var(--color-primary)] hover:underline">Start shopping →</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order.id} to={`/orders/${order.id}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5 hover:shadow-sm transition-shadow"
              style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
              <div>
                <p className="font-semibold">{order.order_number}</p>
                <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>{formatDate(order.created_at)}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(order.status)}`}>
                {order.status.replace(/_/g, ' ')}
              </span>
              <p className="font-bold" style={{ color: 'var(--color-primary)' }}>{formatPrice(order.total_amount)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
