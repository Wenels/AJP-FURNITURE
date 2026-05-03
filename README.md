# AJP Furniture — React + Vite + Supabase

Premium furniture ecommerce for the Kenyan market. Payments via M-Pesa and Stripe.

## Tech stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| UI         | React 18, Vite, JavaScript          |
| Styling    | Tailwind CSS v3                     |
| Routing    | React Router v6                     |
| Database   | Supabase (PostgreSQL + Auth)        |
| Payments   | M-Pesa (Daraja), Stripe             |
| Toasts     | react-hot-toast                     |

## Getting started

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Open `.env` and fill in your real Supabase URL and anon key from your Supabase project dashboard.

### 3. Set up the database
Run `supabase_schema.sql` in your Supabase SQL editor to create tables, triggers, and seed data.

### 4. Run the dev server
```bash
npm run dev
```
Open http://localhost:5173

### 5. Build for production
```bash
npm run build
```

## Project structure

```
src/
├── assets/styles/index.css   # Global CSS + design tokens
├── components/
│   ├── Button.jsx
│   ├── Header.jsx
│   ├── Input.jsx
│   └── ProtectedRoute.jsx
├── context/
│   ├── AuthContext.jsx        # Global auth state
│   └── CartContext.jsx        # Cart with localStorage persistence
├── hooks/
│   └── useAuth.js             # Supabase auth hook
├── lib/
│   ├── supabase.js            # Supabase client singleton
│   └── utils.js               # Helpers: formatPrice, cn, etc.
└── pages/
    ├── admin/                 # Admin panel (dashboard, products, orders, users, affiliates, analytics)
    ├── affiliate/             # Affiliate signup + dashboard
    ├── auth/                  # Sign in + Sign up
    ├── HomePage.jsx
    ├── ProductsPage.jsx
    ├── ProductDetailPage.jsx
    ├── CartPage.jsx
    ├── CheckoutPage.jsx
    ├── OrdersPage.jsx
    ├── OrderDetailPage.jsx
    ├── AboutPage.jsx
    ├── ContactPage.jsx
    └── NotFoundPage.jsx
```

## Security reminders
- Only the **anon key** belongs in `.env`. Never put the service-role key in the frontend.
- Protect sensitive data in Supabase using **Row Level Security (RLS)** policies.
- M-Pesa STK push and Stripe webhooks must be handled by a backend (Supabase Edge Functions recommended).
- See comments tagged `// TODO:` in `CheckoutPage.jsx` for payment integration points.

## Deploying
The app is a standard Vite SPA. Deploy to Vercel, Netlify, or any static host:
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in your hosting dashboard.
- Add a `_redirects` file (Netlify) or `vercel.json` rewrite rule to serve `index.html` for all routes.
