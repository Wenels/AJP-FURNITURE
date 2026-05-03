import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/Button'
import Input from '@/components/Input'
import toast from 'react-hot-toast'

const BUCKET = 'product-images'

const EMPTY = {
  name: '', description: '', price: '', cost_price: '', sku: '',
  category_id: '', stock_quantity: '', affiliate_commission_percentage: '5',
  is_featured: false,
}

export default function AdminProductsPage() {
  const [products, setProducts]     = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [showForm, setShowForm]     = useState(false)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [saving, setSaving]         = useState(false)

  // Image state
  const [imageFiles, setImageFiles]         = useState([])   // new File objects
  const [imagePreviews, setImagePreviews]   = useState([])   // data-URL previews
  const [existingImages, setExistingImages] = useState([])   // saved DB rows
  const fileInputRef = useRef(null)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  useEffect(() => {
    loadAll()
    supabase.from('categories').select('*').order('display_order')
      .then(({ data }) => setCategories(data || []))
  }, [])

  async function loadAll() {
    setLoading(true)
    const { data } = await supabase.from('products')
      .select('*, categories(name), product_images(id, image_url, display_order)')
      .order('created_at', { ascending: false })
    setProducts(data || [])
    setLoading(false)
  }

  function openNew() {
    setForm(EMPTY); setEditing(null)
    setImageFiles([]); setImagePreviews([]); setExistingImages([])
    setShowForm(true)
  }

  function openEdit(p) {
    setForm({
      name: p.name, description: p.description, price: p.price,
      cost_price: p.cost_price || '', sku: p.sku,
      category_id: p.category_id, stock_quantity: p.stock_quantity,
      affiliate_commission_percentage: p.affiliate_commission_percentage,
      is_featured: p.is_featured,
    })
    setEditing(p.id)
    setImageFiles([]); setImagePreviews([])
    setExistingImages(
      [...(p.product_images || [])].sort((a, b) => a.display_order - b.display_order)
    )
    setShowForm(true)
  }

  function handleFileChange(e) {
    const files = Array.from(e.target.files || [])
    const valid = files.filter(f => {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name} is not an image`); return false }
      if (f.size > 5 * 1024 * 1024) { toast.error(`${f.name} exceeds 5 MB`); return false }
      return true
    })
    setImageFiles(prev => [...prev, ...valid])
    valid.forEach(file => {
      const reader = new FileReader()
      reader.onload = ev => setImagePreviews(prev => [...prev, ev.target.result])
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  function removeNewImage(i) {
    setImageFiles(prev => prev.filter((_, idx) => idx !== i))
    setImagePreviews(prev => prev.filter((_, idx) => idx !== i))
  }

  async function removeExistingImage(img) {
    const path = img.image_url.split(`${BUCKET}/`)[1]
    if (path) await supabase.storage.from(BUCKET).remove([path])
    await supabase.from('product_images').delete().eq('id', img.id)
    setExistingImages(prev => prev.filter(i => i.id !== img.id))
    toast.success('Image removed')
  }

  async function uploadImages(productId) {
    const rows = []
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i]
      const ext  = file.name.split('.').pop()
      const path = `${productId}/${Date.now()}-${i}.${ext}`
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true })
      if (error) { toast.error(`Upload failed: ${file.name}`); continue }
      const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path)
      rows.push({ product_id: productId, image_url: publicUrl, display_order: existingImages.length + i })
    }
    return rows
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name:                            form.name.trim(),
        description:                     form.description.trim(),
        price:                           Number(form.price),
        cost_price:                      form.cost_price ? Number(form.cost_price) : null,
        sku:                             form.sku.trim(),
        category_id:                     form.category_id || null,
        stock_quantity:                  Number(form.stock_quantity) || 0,
        affiliate_commission_percentage: Number(form.affiliate_commission_percentage) || 5,
        is_featured:                     Boolean(form.is_featured),
      }
      let productId = editing
      if (!editing) {
        payload.slug = `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
        const { data, error } = await supabase.from('products').insert(payload).select().single()
        if (error) throw error
        productId = data.id
      } else {
        const { error } = await supabase.from('products').update(payload).eq('id', editing)
        if (error) throw error
      }
      if (imageFiles.length > 0) {
        const newRows = await uploadImages(productId)
        if (newRows.length > 0) {
          const { error } = await supabase.from('product_images').insert(newRows)
          if (error) throw error
        }
      }
      toast.success(editing ? 'Product updated' : 'Product created')
      setShowForm(false)
      loadAll()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product and all its images?')) return
    const { data: imgs } = await supabase.from('product_images').select('image_url').eq('product_id', id)
    if (imgs?.length) {
      const paths = imgs.map(i => i.image_url.split(`${BUCKET}/`)[1]).filter(Boolean)
      if (paths.length) await supabase.storage.from(BUCKET).remove(paths)
    }
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Product deleted'); loadAll() }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={openNew}>+ Add product</Button>
      </div>

      {/* ── Form ── */}
      {showForm && (
        <div className="rounded-xl border p-6 mb-6"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <h2 className="font-semibold mb-5">{editing ? 'Edit product' : 'New product'}</h2>
          <form onSubmit={handleSave} className="space-y-6">

            {/* Fields */}
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Name" value={form.name} onChange={e => set('name', e.target.value)} required />
              <Input label="SKU"  value={form.sku}  onChange={e => set('sku', e.target.value)}  required />
              <div className="sm:col-span-2">
                <Input label="Description" value={form.description}
                  onChange={e => set('description', e.target.value)} required />
              </div>
              <Input label="Price (KES)" type="number" min="0" value={form.price}
                onChange={e => set('price', e.target.value)} required />
              <Input label="Cost price (KES)" type="number" min="0" value={form.cost_price}
                onChange={e => set('cost_price', e.target.value)} />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium">Category</label>
                <select value={form.category_id} onChange={e => set('category_id', e.target.value)}
                  className="rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <Input label="Stock quantity" type="number" min="0" value={form.stock_quantity}
                onChange={e => set('stock_quantity', e.target.value)} />
              <Input label="Affiliate commission (%)" type="number" min="0" max="100"
                value={form.affiliate_commission_percentage}
                onChange={e => set('affiliate_commission_percentage', e.target.value)} />
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={form.is_featured}
                  onChange={e => set('is_featured', e.target.checked)}
                  className="accent-[var(--color-primary)]" />
                Featured on homepage
              </label>
            </div>

            {/* ── Image upload ── */}
            <div>
              <p className="text-sm font-medium mb-3">Product images</p>

              {/* Saved images */}
              {existingImages.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-3">
                  {existingImages.map((img, i) => (
                    <div key={img.id}
                      className="relative group h-24 w-24 rounded-xl overflow-hidden border"
                      style={{ borderColor: 'var(--color-border)' }}>
                      <img src={img.image_url} alt={`Product image ${i + 1}`}
                        className="h-full w-full object-cover" />
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 rounded text-[9px] font-bold px-1.5 py-0.5 text-white"
                          style={{ backgroundColor: 'var(--color-primary)' }}>MAIN</span>
                      )}
                      <button type="button" onClick={() => removeExistingImage(img)}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-xl opacity-0 group-hover:opacity-100 transition-opacity">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* New previews */}
              {imagePreviews.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-3">
                  {imagePreviews.map((src, i) => (
                    <div key={i}
                      className="relative group h-24 w-24 rounded-xl overflow-hidden border-2 border-dashed"
                      style={{ borderColor: 'var(--color-primary)' }}>
                      <img src={src} alt={`Preview ${i + 1}`} className="h-full w-full object-cover" />
                      <span className="absolute top-1 left-1 rounded text-[9px] font-bold px-1.5 py-0.5 text-white"
                        style={{ backgroundColor: 'var(--color-primary)' }}>NEW</span>
                      <button type="button" onClick={() => removeNewImage(i)}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-xl opacity-0 group-hover:opacity-100 transition-opacity">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Drop zone / picker */}
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center gap-4 rounded-xl border-2 border-dashed px-5 py-4 text-sm transition-colors hover:border-[var(--color-primary)] hover:bg-stone-50 dark:hover:bg-stone-800/40"
                style={{ borderColor: 'var(--color-border)' }}>
                <span className="text-3xl">🖼️</span>
                <div className="text-left">
                  <p className="font-medium">Click to add images</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>
                    PNG, JPG or WEBP · Max 5 MB each · Multiple allowed · First image = main photo
                  </p>
                </div>
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" multiple
                className="hidden" onChange={handleFileChange} />
            </div>

            <div className="flex gap-3">
              <Button type="submit" isLoading={saving}>{editing ? 'Save changes' : 'Create product'}</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      {/* ── Table ── */}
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
                {['Image', 'Name', 'Category', 'Price', 'Stock', 'Featured', ''].map(h => (
                  <th key={h} className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center" style={{ color: 'var(--color-muted)' }}>
                    No products yet — click "+ Add product" to get started.
                  </td>
                </tr>
              ) : products.map(p => {
                const thumb = p.product_images?.find(i => i.display_order === 0) || p.product_images?.[0]
                return (
                  <tr key={p.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                    <td className="px-4 py-3">
                      <div className="h-11 w-11 rounded-lg overflow-hidden shrink-0"
                        style={{ backgroundColor: 'var(--color-background)' }}>
                        {thumb?.image_url
                          ? <img src={thumb.image_url} alt={p.name} className="h-full w-full object-cover" />
                          : <div className="h-full w-full flex items-center justify-center text-xl">🪑</div>
                        }
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium max-w-[180px] truncate">{p.name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--color-muted)' }}>{p.categories?.name || '—'}</td>
                    <td className="px-4 py-3">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3">{p.stock_quantity}</td>
                    <td className="px-4 py-3">{p.is_featured ? '✓' : '—'}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(p)}
                        className="text-xs mr-3 hover:underline" style={{ color: 'var(--color-primary)' }}>Edit</button>
                      <button onClick={() => handleDelete(p.id)}
                        className="text-xs text-red-500 hover:underline">Delete</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}