import { Link } from 'react-router-dom'
import Button from '@/components/Button'

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-6">About AJP Furniture</h1>
      <p className="text-lg mb-4" style={{ color: 'var(--color-muted)' }}>
        AJP Furniture was founded with a simple mission — to bring beautifully crafted,
        long-lasting wood furniture to Kenyan homes at honest prices.
      </p>
      <p style={{ color: 'var(--color-muted)' }}>
        Every piece we make is built by hand using locally sourced hardwoods. We believe
        furniture should last generations, not just seasons.
      </p>

      <div className="mt-12 grid sm:grid-cols-3 gap-6">
        {[
          { icon: '🌳', title: 'Local timber',  desc: 'Sourced only from certified Kenyan forests.' },
          { icon: '🪚', title: 'Hand-crafted',  desc: 'Every joint cut and finished by skilled artisans.' },
          { icon: '📱', title: 'Pay with M-Pesa', desc: 'Seamless checkout — no card required.' },
        ].map(f => (
          <div key={f.title} className="rounded-xl border p-5 text-center"
            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
            <div className="text-4xl mb-3">{f.icon}</div>
            <h3 className="font-semibold mb-1">{f.title}</h3>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{f.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex gap-4">
        <Link to="/products"><Button>Shop now</Button></Link>
        <Link to="/contact"><Button variant="outline">Contact us</Button></Link>
      </div>
    </div>
  )
}
