import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/Button'

function ProductCard({ product }) {
  const image = product.product_images?.[0]?.image_url
  return (
    <Link to={`/products/${product.slug}`}
      className="group rounded-xl border overflow-hidden transition-shadow hover:shadow-md"
      style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
      <div className="aspect-square bg-stone-100 dark:bg-stone-800 overflow-hidden">
        {image
          ? <img src={image} alt={product.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
          : <div className="h-full w-full flex items-center justify-center text-4xl">🪑</div>
        }
      </div>
      <div className="p-4">
        <h3 className="font-semibold truncate">{product.name}</h3>
        <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{product.categories?.name}</p>
        <p className="mt-2 font-bold" style={{ color: 'var(--color-primary)' }}>{formatPrice(product.price)}</p>
      </div>
    </Link>
  )
}

export default function HomePage() {
  const [featured, setFeatured]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: products }, { data: cats }] = await Promise.all([
        supabase.from('products')
          .select('*, categories(name,slug), product_images(image_url)')
          .eq('is_featured', true).limit(8),
        supabase.from('categories').select('*').order('display_order'),
      ])
      setFeatured(products || [])
      setCategories(cats || [])
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="relative py-24 px-4 text-center overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #fdf3ea 0%, #fae0c4 100%)' }}>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight" style={{ color: 'var(--color-foreground)' }}>
          Mastering Wood<br />
          <span style={{ color: 'var(--color-primary)' }}>Colour & Design</span>
        </h1>
        <p className="mt-6 max-w-xl mx-auto text-lg" style={{ color: 'var(--color-muted)' }}>
          Premium handcrafted furniture built for Kenyan homes. Pay with M-Pesa or card.
        </p>
        <div className="mt-8 flex gap-4 justify-center flex-wrap">
          <Link to="/products">
            <Button size="lg">Shop now</Button>
          </Link>
          <Link to="/about">
            <Button size="lg" variant="outline">Our story</Button>
          </Link>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8">Shop by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map(c => (
              <Link key={c.id} to={`/products?category=${c.slug}`}
                className="flex flex-col items-center gap-2 rounded-xl p-4 text-center border transition-colors hover:border-[var(--color-primary)]"
                style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
                <span className="text-3xl">{categoryIcon(c.slug)}</span>
                <span className="text-sm font-medium">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 py-8 pb-24">
        <h2 className="text-2xl font-bold mb-8">Featured pieces</h2>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="rounded-xl border animate-pulse" style={{ borderColor: 'var(--color-border)' }}>
                <div className="aspect-square bg-stone-200 dark:bg-stone-700 rounded-t-xl" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-3/4" />
                  <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <p className="text-center py-16" style={{ color: 'var(--color-muted)' }}>
            No featured products yet — check back soon.
          </p>
        )}
        <div className="mt-12 text-center">
          <Link to="/products"><Button variant="outline" size="lg">View all products</Button></Link>
        </div>
      </section>
    </div>
  )
}

function categoryIcon(slug) {
  const map = { 'living-room': '🛋️', bedroom: '🛏️', dining: '🍽️', office: '🖥️', outdoor: '🌿', storage: '🗄️' }
  return map[slug] || '🪑'
}
