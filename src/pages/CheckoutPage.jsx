import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useCart } from '@/context/CartContext'
import { useAuthContext } from '@/context/AuthContext'
import { formatPrice, generateOrderNumber } from '@/lib/utils'
import Button from '@/components/Button'
import Input from '@/components/Input'
import toast from 'react-hot-toast'

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { user }  = useAuthContext()
  const navigate  = useNavigate()

  const [form, setForm] = useState({
    address: '', notes: '', paymentMethod: 'mpesa', phone: '',
  })
  const [loading, setLoading] = useState(false)

  function set(key, val) { setForm(f => ({ ...f, [key]: val })) }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.address.trim()) return toast.error('Please enter a delivery address')
    if (form.paymentMethod === 'mpesa' && !form.phone.trim()) return toast.error('Enter your M-Pesa phone number')
    if (items.length === 0) return toast.error('Your cart is empty')

    setLoading(true)
    try {
      const orderNumber = generateOrderNumber()

      // 1. Create order in Supabase
      const { data: order, error: orderErr } = await supabase.from('orders').insert({
        user_id:          user.id,
        order_number:     orderNumber,
        status:           'pending',
        payment_method:   form.paymentMethod,
        total_amount:     total,
        shipping_address: form.address,
        notes:            form.notes || null,
        payment_status:   'pending',
      }).select().single()

      if (orderErr) throw orderErr

      // 2. Create order items
      const orderItems = items.map(item => ({
        order_id:   order.id,
        product_id: item.id,
        quantity:   item.quantity,
        unit_price: item.price,
        subtotal:   item.price * item.quantity,
      }))
      const { error: itemsErr } = await supabase.from('order_items').insert(orderItems)
      if (itemsErr) throw itemsErr

      // 3. Initiate payment
      if (form.paymentMethod === 'mpesa') {
        // TODO: Call your Supabase Edge Function or backend for M-Pesa STK push
        // const res = await fetch('/api/mpesa/initiate', { method: 'POST', body: JSON.stringify({ phone: form.phone, amount: total, orderId: order.id }) })
        toast.success('Check your phone for the M-Pesa prompt')
      } else {
        // TODO: Integrate Stripe.js payment intent
        toast.success('Redirecting to Stripe…')
      }

      clearCart()
      navigate(`/orders/${order.id}`)
    } catch (err) {
      toast.error(err.message || 'Order failed — please try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <div className="grid md:grid-cols-5 gap-8">
        {/* Form */}
        <form onSubmit={handleSubmit} className="md:col-span-3 space-y-6">
          <div className="rounded-xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <h2 className="font-semibold">Delivery details</h2>
            <Input label="Delivery address" required value={form.address}
              onChange={e => set('address', e.target.value)}
              placeholder="Street, estate, city" />
            <Input label="Order notes (optional)" value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Any special instructions…" />
          </div>

          <div className="rounded-xl border p-6 space-y-4"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <h2 className="font-semibold">Payment method</h2>
            {[{ id: 'mpesa', label: '📱 M-Pesa', sub: 'Receive an STK push on your Safaricom number' },
              { id: 'stripe', label: '💳 Card (Stripe)', sub: 'Visa, Mastercard, or other cards' }
            ].map(opt => (
              <label key={opt.id}
                className="flex items-start gap-3 cursor-pointer rounded-lg border p-4 transition-colors"
                style={{ borderColor: form.paymentMethod === opt.id ? 'var(--color-primary)' : 'var(--color-border)' }}>
                <input type="radio" name="payment" value={opt.id}
                  checked={form.paymentMethod === opt.id}
                  onChange={() => set('paymentMethod', opt.id)}
                  className="mt-0.5 accent-[var(--color-primary)]" />
                <div>
                  <p className="font-medium">{opt.label}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{opt.sub}</p>
                </div>
              </label>
            ))}
            {form.paymentMethod === 'mpesa' && (
              <Input label="M-Pesa phone number" value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="07XXXXXXXX" type="tel" />
            )}
          </div>

          <Button type="submit" size="lg" isLoading={loading} className="w-full">
            Place order — {formatPrice(total)}
          </Button>
        </form>

        {/* Order summary */}
        <div className="md:col-span-2">
          <div className="rounded-xl border p-5 sticky top-20"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <h2 className="font-semibold mb-4">Order summary</h2>
            <div className="space-y-3">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="truncate max-w-[160px]">{item.name} × {item.quantity}</span>
                  <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between font-bold"
              style={{ borderColor: 'var(--color-border)' }}>
              <span>Total</span>
              <span style={{ color: 'var(--color-primary)' }}>{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
