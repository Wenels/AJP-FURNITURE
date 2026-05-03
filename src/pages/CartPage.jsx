import { Link } from 'react-router-dom'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/Button'

export default function CartPage() {
  const { items, removeItem, updateQty, clearCart, total, itemCount } = useCart()

  if (itemCount === 0) return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
      <span className="text-6xl">🛒</span>
      <p className="text-xl font-semibold">Your cart is empty</p>
      <Link to="/products"><Button>Browse products</Button></Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Your cart ({itemCount})</h1>
        <button onClick={clearCart}
          className="text-sm text-red-500 hover:underline">Clear cart</button>
      </div>

      <div className="space-y-4">
        {items.map(item => (
          <div key={item.id}
            className="flex gap-4 rounded-xl border p-4 items-center"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <div className="h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-800">
              {item.product_images?.[0]?.image_url
                ? <img src={item.product_images[0].image_url} alt={item.name} className="h-full w-full object-cover" />
                : <div className="h-full w-full flex items-center justify-center text-2xl">🪑</div>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{item.name}</p>
              <p className="text-sm mt-0.5" style={{ color: 'var(--color-primary)' }}>{formatPrice(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center border rounded-lg overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
                <button onClick={() => updateQty(item.id, item.quantity - 1)}
                  className="px-2.5 py-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">−</button>
                <span className="px-3 py-1.5 font-medium text-sm">{item.quantity}</span>
                <button onClick={() => updateQty(item.id, item.quantity + 1)}
                  className="px-2.5 py-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">+</button>
              </div>
              <p className="w-24 text-right font-bold">{formatPrice(item.price * item.quantity)}</p>
              <button onClick={() => removeItem(item.id)}
                className="ml-2 text-red-400 hover:text-red-600 transition-colors">✕</button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-8 rounded-xl border p-6"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <div className="flex justify-between text-lg font-bold mb-6">
          <span>Total</span>
          <span style={{ color: 'var(--color-primary)' }}>{formatPrice(total)}</span>
        </div>
        <Link to="/checkout">
          <Button size="lg" className="w-full">Proceed to checkout</Button>
        </Link>
        <Link to="/products">
          <Button variant="ghost" size="lg" className="w-full mt-2">Continue shopping</Button>
        </Link>
      </div>
    </div>
  )
}
