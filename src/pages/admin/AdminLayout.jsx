import { NavLink, Outlet, Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/admin/dashboard',  label: 'Dashboard',  icon: '📊' },
  { to: '/admin/products',   label: 'Products',   icon: '🪑' },
  { to: '/admin/orders',     label: 'Orders',     icon: '📦' },
  { to: '/admin/users',      label: 'Users',      icon: '👥' },
  { to: '/admin/affiliates', label: 'Affiliates', icon: '💰' },
  { to: '/admin/analytics',  label: 'Analytics',  icon: '📈' },
]

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r flex flex-col"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
        <div className="p-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Admin</p>
          <p className="text-sm font-bold mt-0.5" style={{ color: 'var(--color-primary)' }}>AJP Furniture</p>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) =>
                cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive ? 'text-white' : 'hover:bg-stone-100 dark:hover:bg-stone-800')
              }
              style={({ isActive }) => isActive ? { backgroundColor: 'var(--color-primary)' } : {}}
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <Link to="/" className="flex items-center gap-2 text-sm hover:opacity-70 transition-opacity"
            style={{ color: 'var(--color-muted)' }}>
            ← Back to site
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto" style={{ backgroundColor: 'var(--color-background)' }}>
        <Outlet />
      </main>
    </div>
  )
}
