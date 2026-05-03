import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import ProtectedRoute from '@/components/ProtectedRoute'
import Header from '@/components/Header'

// Public pages
import HomePage         from '@/pages/HomePage'
import ProductsPage     from '@/pages/ProductsPage'
import ProductDetailPage from '@/pages/ProductDetailPage'
import CartPage         from '@/pages/CartPage'
import AboutPage        from '@/pages/AboutPage'
import ContactPage      from '@/pages/ContactPage'
import NotFoundPage     from '@/pages/NotFoundPage'

// Auth
import SignInPage from '@/pages/auth/SignInPage'
import SignUpPage from '@/pages/auth/SignUpPage'

// Protected
import CheckoutPage    from '@/pages/CheckoutPage'
import OrdersPage      from '@/pages/OrdersPage'
import OrderDetailPage from '@/pages/OrderDetailPage'

// Affiliate
import AffiliateSignupPage    from '@/pages/affiliate/SignupPage'
import AffiliateDashboardPage from '@/pages/affiliate/DashboardPage'

// Admin
import AdminLayout       from '@/pages/admin/AdminLayout'
import AdminDashboard    from '@/pages/admin/DashboardPage'
import AdminProducts     from '@/pages/admin/ProductsPage'
import AdminOrders       from '@/pages/admin/OrdersPage'
import AdminUsers        from '@/pages/admin/UsersPage'
import AdminAffiliates   from '@/pages/admin/AffiliatesPage'
import AdminAnalytics    from '@/pages/admin/AnalyticsPage'

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
          <Routes>
            {/* Public — with header */}
            <Route path="/" element={<Layout><HomePage /></Layout>} />
            <Route path="/products" element={<Layout><ProductsPage /></Layout>} />
            <Route path="/products/:slug" element={<Layout><ProductDetailPage /></Layout>} />
            <Route path="/cart" element={<Layout><CartPage /></Layout>} />
            <Route path="/about" element={<Layout><AboutPage /></Layout>} />
            <Route path="/contact" element={<Layout><ContactPage /></Layout>} />

            {/* Auth */}
            <Route path="/auth/signin" element={<SignInPage />} />
            <Route path="/auth/signup" element={<SignUpPage />} />

            {/* Protected — with header */}
            <Route path="/checkout" element={
              <Layout><ProtectedRoute><CheckoutPage /></ProtectedRoute></Layout>
            } />
            <Route path="/orders" element={
              <Layout><ProtectedRoute><OrdersPage /></ProtectedRoute></Layout>
            } />
            <Route path="/orders/:id" element={
              <Layout><ProtectedRoute><OrderDetailPage /></ProtectedRoute></Layout>
            } />

            {/* Affiliate */}
            <Route path="/affiliate/signup" element={
              <Layout><ProtectedRoute><AffiliateSignupPage /></ProtectedRoute></Layout>
            } />
            <Route path="/affiliate/dashboard" element={
              <Layout><ProtectedRoute><AffiliateDashboardPage /></ProtectedRoute></Layout>
            } />

            {/* Admin — nested under AdminLayout, no outer header */}
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route path="dashboard"  element={<AdminDashboard />} />
              <Route path="products"   element={<AdminProducts />} />
              <Route path="orders"     element={<AdminOrders />} />
              <Route path="users"      element={<AdminUsers />} />
              <Route path="affiliates" element={<AdminAffiliates />} />
              <Route path="analytics"  element={<AdminAnalytics />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
