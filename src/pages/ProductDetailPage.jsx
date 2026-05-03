import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'
import { useCart } from '@/context/CartContext'
import Button from '@/components/Button'

export default function ProductDetailPage() {
  const { slug }       = useParams()
  const navigate       = useNavigate()
  const { addItem }    = useCart()
  const [product, setProduct] = useState(null)
  const [qty, setQty]  = useState(1)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    supabase.from('products')
      .select('*, categories(name,slug), product_images(image_url,alt_text,display_order)')
      .eq('slug', slug)
      .single()
      .then(({ data }) => {
        setProduct(data)
        setLoading(false)
      })
  }, [slug])

  if (loading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
    </div>
  )

  if (!product) return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <p className="text-lg">Product not found.</p>
      <Button onClick={() => navigate('/products')} variant="outline">Back to products</Button>
    </div>
  )

  const images = [...(product.product_images || [])].sort((a, b) => a.display_order - b.display_order)

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <button onClick={() => navigate(-1)}
        className="mb-6 text-sm flex items-center gap-1 hover:opacity-70 transition-opacity"
        style={{ color: 'var(--color-muted)' }}>
        ← Back
      </button>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800">
            {images[activeImage]?.image_url
              ? <img src={images[activeImage].image_url} alt={images[activeImage].alt_text || product.name}
                  className="h-full w-full object-cover" />
              : <div className="h-full w-full flex items-center justify-center text-6xl">🪑</div>
            }
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                    i === activeImage ? 'border-[var(--color-primary)]' : 'border-transparent'
                  }`}>
                  <img src={img.image_url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div>
            <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{product.categories?.name}</span>
            <h1 className="text-3xl font-bold mt-1">{product.name}</h1>
            <p className="text-2xl font-bold mt-2" style={{ color: 'var(--color-primary)' }}>{formatPrice(product.price)}</p>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>{product.description}</p>

          <div className="flex items-center gap-2 text-sm">
            <span style={{ color: 'var(--color-muted)' }}>SKU:</span>
            <span className="font-mono">{product.sku}</span>
          </div>

          {product.stock_quantity > 0 ? (
            <span className="text-sm text-green-600 font-medium">✓ In stock ({product.stock_quantity} available)</span>
          ) : (
            <span className="text-sm text-red-500 font-medium">✗ Out of stock</span>
          )}

          {/* Qty + Add to cart */}
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center border rounded-lg overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))}
                className="px-3 py-2 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors text-lg">−</button>
              <span className="px-4 py-2 font-medium">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock_quantity, q + 1))}
                className="px-3 py-2 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors text-lg">+</button>
            </div>
            <Button
              onClick={() => addItem(product, qty)}
              disabled={product.stock_quantity === 0}
              className="flex-1"
              size="lg"
            >
              Add to cart
            </Button>
          </div>

          {product.affiliate_commission_percentage > 0 && (
            <p className="text-xs px-3 py-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200">
              💰 Earn {product.affiliate_commission_percentage}% commission as an affiliate on this product.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
