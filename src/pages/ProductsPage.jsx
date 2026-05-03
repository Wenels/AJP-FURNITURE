import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')

  const activeCategory = searchParams.get('category') || 'all'

  useEffect(() => {
    supabase.from('categories').select('*').order('display_order')
      .then(({ data }) => setCategories(data || []))
  }, [])

  useEffect(() => {
    setLoading(true)
    let q = supabase.from('products')
      .select('*, categories(name,slug), product_images(image_url,display_order)')
      .order('created_at', { ascending: false })

    if (activeCategory !== 'all') {
      q = q.eq('categories.slug', activeCategory)
    }

    q.then(({ data }) => {
      let rows = data || []
      if (activeCategory !== 'all') {
        rows = rows.filter(p => p.categories?.slug === activeCategory)
      }
      if (search.trim()) {
        const s = search.toLowerCase()
        rows = rows.filter(p => p.name.toLowerCase().includes(s) || p.description?.toLowerCase().includes(s))
      }
      setProducts(rows)
      setLoading(false)
    })
  }, [activeCategory, search])

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">All Products</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8 items-center">
        <input
          type="search"
          placeholder="Search products…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSearchParams({})}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeCategory === 'all'
                ? 'text-white'
                : 'border hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
            style={activeCategory === 'all' ? { backgroundColor: 'var(--color-primary)' } : { borderColor: 'var(--color-border)' }}
          >
            All
          </button>
          {categories.map(c => (
            <button key={c.id}
              onClick={() => setSearchParams({ category: c.slug })}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeCategory === c.slug
                  ? 'text-white'
                  : 'border hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
              style={activeCategory === c.slug ? { backgroundColor: 'var(--color-primary)' } : { borderColor: 'var(--color-border)' }}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="rounded-xl border animate-pulse" style={{ borderColor: 'var(--color-border)' }}>
              <div className="aspect-square bg-stone-200 dark:bg-stone-700 rounded-t-xl" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-3/4" />
                <div className="h-3 bg-stone-200 dark:bg-stone-700 rounded w-1/2" />
                <div className="h-4 bg-stone-200 dark:bg-stone-700 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="py-24 text-center" style={{ color: 'var(--color-muted)' }}>
          No products found.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(p => (
            <Link key={p.id} to={`/products/${p.slug}`}
              className="group rounded-xl border overflow-hidden hover:shadow-md transition-shadow"
              style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
              <div className="aspect-square bg-stone-100 dark:bg-stone-800 overflow-hidden">
                {p.product_images?.[0]?.image_url
                  ? <img src={p.product_images[0].image_url} alt={p.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                  : <div className="h-full w-full flex items-center justify-center text-4xl">🪑</div>
                }
              </div>
              <div className="p-4">
                <h3 className="font-semibold truncate">{p.name}</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{p.categories?.name}</p>
                <p className="mt-2 font-bold" style={{ color: 'var(--color-primary)' }}>{formatPrice(p.price)}</p>
                {p.stock_quantity === 0 && (
                  <span className="mt-1 inline-block text-xs text-red-500">Out of stock</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
