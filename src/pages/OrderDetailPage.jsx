import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { formatPrice, formatDate, getStatusColor } from '@/lib/utils'
import Button from '@/components/Button'

export default function OrderDetailPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [order, setOrder]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('orders')
      .select('*, order_items(*, products(name, price))')
      .eq('id', id)
      .single()
      .then(({ data }) => { setOrder(data); setLoading(false) })
  }, [id])

  if (loading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
    </div>
  )

  if (!order) return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <p>Order not found.</p>
      <Button onClick={() => navigate('/orders')} variant="outline">Back to orders</Button>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <button onClick={() => navigate('/orders')}
        className="mb-6 text-sm flex items-center gap-1 hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
        ← My orders
      </button>

      <div className="rounded-xl border p-6" style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">{order.order_number}</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{formatDate(order.created_at)}</p>
          </div>
          <span className={`self-start rounded-full px-4 py-1.5 text-sm font-medium ${getStatusColor(order.status)}`}>
            {order.status.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="space-y-3 mb-6">
          {(order.order_items || []).map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <span>{item.products?.name} × {item.quantity}</span>
              <span className="font-medium">{formatPrice(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-4 space-y-2 text-sm" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex justify-between font-bold text-base">
            <span>Total</span>
            <span style={{ color: 'var(--color-primary)' }}>{formatPrice(order.total_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--color-muted)' }}>Payment</span>
            <span className="capitalize">{order.payment_method}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--color-muted)' }}>Payment status</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(order.payment_status)}`}>
              {order.payment_status}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--color-muted)' }}>Delivery address</span>
            <span className="text-right max-w-[60%]">{order.shipping_address}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
