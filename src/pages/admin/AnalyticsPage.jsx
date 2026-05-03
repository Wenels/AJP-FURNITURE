import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'

export default function AdminAnalyticsPage() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const now   = new Date()
      const y     = now.getFullYear()
      const m     = String(now.getMonth() + 1).padStart(2, '0')

      const [
        { data: byMonth },
        { data: byPayment },
        { data: topProducts },
        { data: ordersByStatus },
      ] = await Promise.all([
        // Revenue per month this year
        supabase.from('orders')
          .select('created_at, total_amount')
          .eq('payment_status', 'completed')
          .gte('created_at', `${y}-01-01`)
          .order('created_at'),

        // By payment method
        supabase.from('orders')
          .select('payment_method, total_amount')
          .eq('payment_status', 'completed'),

        // Top 5 products by units sold
        supabase.from('order_items')
          .select('quantity, products(name)')
          .order('quantity', { ascending: false })
          .limit(50),

        // Orders by status
        supabase.from('orders').select('status'),
      ])

      // Group by month
      const monthlyMap = {}
      ;(byMonth || []).forEach(o => {
        const mn = o.created_at.slice(0, 7)
        monthlyMap[mn] = (monthlyMap[mn] || 0) + Number(o.total_amount)
      })

      // Group by payment method
      const paymentMap = {}
      ;(byPayment || []).forEach(o => {
        paymentMap[o.payment_method] = (paymentMap[o.payment_method] || 0) + Number(o.total_amount)
      })

      // Top products
      const productMap = {}
      ;(topProducts || []).forEach(item => {
        const name = item.products?.name || 'Unknown'
        productMap[name] = (productMap[name] || 0) + item.quantity
      })
      const topProd = Object.entries(productMap)
        .sort((a, b) => b[1] - a[1]).slice(0, 5)

      // Status counts
      const statusMap = {}
      ;(ordersByStatus || []).forEach(o => {
        statusMap[o.status] = (statusMap[o.status] || 0) + 1
      })

      setData({ monthlyMap, paymentMap, topProd, statusMap })
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
    </div>
  )

  const totalRevenue = Object.values(data.paymentMap).reduce((s, v) => s + v, 0)
  const maxMonthly   = Math.max(...Object.values(data.monthlyMap), 1)

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const y = new Date().getFullYear()
  const monthlyBars = MONTHS.map((label, i) => {
    const key = `${y}-${String(i + 1).padStart(2, '0')}`
    return { label, value: data.monthlyMap[key] || 0 }
  })

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-bold">Analytics</h1>

      {/* Monthly revenue bar chart */}
      <div className="rounded-xl border p-5"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <h2 className="font-semibold mb-5">Monthly revenue — {y}</h2>
        <div className="flex items-end gap-2 h-40">
          {monthlyBars.map(({ label, value }) => (
            <div key={label} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px]" style={{ color: 'var(--color-muted)' }}>
                {value > 0 ? `${Math.round(value / 1000)}k` : ''}
              </span>
              <div
                className="w-full rounded-t-sm transition-all"
                style={{
                  height: `${(value / maxMonthly) * 120 + (value > 0 ? 4 : 0)}px`,
                  backgroundColor: value > 0 ? 'var(--color-primary)' : 'var(--color-border)',
                  opacity: value > 0 ? 1 : 0.4,
                }}
              />
              <span className="text-[10px]" style={{ color: 'var(--color-muted)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Payment methods */}
        <div className="rounded-xl border p-5"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <h2 className="font-semibold mb-4">Revenue by payment</h2>
          <div className="space-y-3">
            {Object.entries(data.paymentMap).map(([method, amount]) => (
              <div key={method}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize">{method}</span>
                  <span className="font-medium">{formatPrice(amount)}</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-border)' }}>
                  <div className="h-full rounded-full" style={{
                    width: `${(amount / totalRevenue) * 100}%`,
                    backgroundColor: 'var(--color-primary)',
                  }} />
                </div>
              </div>
            ))}
            {Object.keys(data.paymentMap).length === 0 && (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No data yet.</p>
            )}
          </div>
        </div>

        {/* Top products */}
        <div className="rounded-xl border p-5"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <h2 className="font-semibold mb-4">Top products by units</h2>
          <ol className="space-y-2">
            {data.topProd.map(([name, qty], i) => (
              <li key={name} className="flex items-center gap-3 text-sm">
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: 'var(--color-primary)' }}>
                  {i + 1}
                </span>
                <span className="flex-1 truncate">{name}</span>
                <span className="font-medium">{qty}</span>
              </li>
            ))}
            {data.topProd.length === 0 && (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No data yet.</p>
            )}
          </ol>
        </div>

        {/* Orders by status */}
        <div className="rounded-xl border p-5"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <h2 className="font-semibold mb-4">Orders by status</h2>
          <div className="space-y-2">
            {Object.entries(data.statusMap)
              .sort((a, b) => b[1] - a[1])
              .map(([status, count]) => (
                <div key={status} className="flex items-center justify-between text-sm">
                  <span className="capitalize">{status.replace(/_/g, ' ')}</span>
                  <span className="font-bold">{count}</span>
                </div>
              ))
            }
            {Object.keys(data.statusMap).length === 0 && (
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No orders yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
