import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge Tailwind classes safely */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/** Format price in KES */
export function formatPrice(amount, currency = 'KES') {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Format a date string */
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(new Date(dateStr))
}

/** Generate a simple order number */
export function generateOrderNumber() {
  return `AJP-${Date.now().toString().slice(-6)}`
}

/** Truncate text to a max length */
export function truncate(str, max = 80) {
  if (!str) return ''
  return str.length > max ? str.slice(0, max) + '…' : str
}

/** Status badge colours */
export function getStatusColor(status) {
  const map = {
    pending:          'bg-amber-100 text-amber-800',
    paid:             'bg-blue-100 text-blue-800',
    processing:       'bg-indigo-100 text-indigo-800',
    out_for_delivery: 'bg-purple-100 text-purple-800',
    delivered:        'bg-green-100 text-green-800',
    cancelled:        'bg-red-100 text-red-800',
    refunded:         'bg-gray-100 text-gray-800',
    completed:        'bg-green-100 text-green-800',
    failed:           'bg-red-100 text-red-800',
    requested:        'bg-amber-100 text-amber-800',
    approved:         'bg-blue-100 text-blue-800',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}
