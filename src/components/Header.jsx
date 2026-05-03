import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import toast from 'react-hot-toast'

export default function Header() {
  const { user, isAuthenticated, isAdmin, signOut } = useAuthContext()
  const { itemCount } = useCart()
  const navigate      = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  async function handleSignOut() {
    setMenuOpen(false)
    await signOut()
    toast.success('Signed out')
    navigate('/')
  }

  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
              AJP Furniture
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/products" className="hover:text-[var(--color-primary)] transition-colors">Products</Link>
            <Link to="/about"    className="hover:text-[var(--color-primary)] transition-colors">About</Link>
            <Link to="/contact"  className="hover:text-[var(--color-primary)] transition-colors">Contact</Link>
            {isAdmin && (
              <Link to="/admin/dashboard"
                className="font-semibold hover:text-[var(--color-primary)] transition-colors"
                style={{ color: 'var(--color-primary)' }}>
                Admin
              </Link>
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Cart */}
            <Link to="/cart"
              className="relative p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: 'var(--color-primary)' }}>
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen(v => !v)}
                  className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                >
                  <span className="hidden sm:block max-w-[160px] truncate">{user?.email}</span>
                  <span className="text-xs">{menuOpen ? '▴' : '▾'}</span>
                </button>

                {menuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-52 rounded-xl border py-1.5 shadow-lg z-50"
                    style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
                  >
                    {/* Role badge */}
                    <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                      <p className="text-xs font-medium truncate" style={{ color: 'var(--color-muted)' }}>
                        {user?.email}
                      </p>
                      <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize
                        ${user?.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                          user?.role === 'affiliate' ? 'bg-blue-100 text-blue-700' :
                          'bg-stone-100 text-stone-600'}`}>
                        {user?.role || 'customer'}
                      </span>
                    </div>

                    <Link to="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
                      📦 My Orders
                    </Link>

                    {user?.role === 'affiliate' && (
                      <Link to="/affiliate/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
                        💰 Affiliate Dashboard
                      </Link>
                    )}

                    {isAdmin && (
                      <Link to="/admin/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
                        ⚙️ Admin Panel
                      </Link>
                    )}

                    <hr className="my-1" style={{ borderColor: 'var(--color-border)' }} />

                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      🚪 Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/auth/signin"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
                  Sign in
                </Link>
                <Link to="/auth/signup"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-white transition-colors"
                  style={{ backgroundColor: 'var(--color-primary)' }}>
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}