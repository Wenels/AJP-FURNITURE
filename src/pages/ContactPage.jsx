import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from '@/components/Button'
import Input from '@/components/Input'

export default function ContactPage() {
  const [form, setForm]     = useState({ name: '', email: '', message: '' })
  const [loading, setLoading] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    // TODO: wire to Supabase Edge Function or Resend
    await new Promise(r => setTimeout(r, 800))
    toast.success("Message sent! We'll get back to you within 24 hours.")
    setForm({ name: '', email: '', message: '' })
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-2">Get in touch</h1>
      <p className="mb-10" style={{ color: 'var(--color-muted)' }}>
        Questions about an order, custom furniture, or a trade enquiry? We'd love to hear from you.
      </p>

      <div className="grid sm:grid-cols-2 gap-10">
        <div className="space-y-5">
          {[
            { icon: '📍', label: 'Location', value: 'Nairobi, Kenya', href: null },
            { icon: '📱', label: 'WhatsApp', value: '+254 700 000 000', href: 'https://wa.me/254700000000' },
            { icon: '✉️', label: 'Email', value: 'hello@ajpfurniture.co.ke', href: 'mailto:hello@ajpfurniture.co.ke' },
          ].map(item => (
            <div key={item.label}>
              <p className="text-sm font-medium mb-1">{item.icon} {item.label}</p>
              {item.href
                ? <a href={item.href} className="text-sm hover:underline" style={{ color: 'var(--color-primary)' }}>{item.value}</a>
                : <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{item.value}</p>
              }
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Your name" value={form.name} onChange={e => set('name', e.target.value)} required />
          <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} required />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Message</label>
            <textarea
              value={form.message}
              onChange={e => set('message', e.target.value)}
              required rows={4}
              placeholder="How can we help?"
              className="rounded-lg border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}
            />
          </div>
          <Button type="submit" isLoading={loading} className="w-full">Send message</Button>
        </form>
      </div>
    </div>
  )
}
