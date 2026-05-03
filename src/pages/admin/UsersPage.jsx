import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function AdminUsersPage() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [updating, setUpdating] = useState(null)

  useEffect(() => { loadUsers() }, [])

  async function loadUsers() {
    setLoading(true)
    const { data } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }

  async function toggleBlock(user) {
    setUpdating(user.id)
    const { error } = await supabase
      .from('users')
      .update({ is_blocked: !user.is_blocked })
      .eq('id', user.id)
    if (error) toast.error(error.message)
    else {
      toast.success(user.is_blocked ? 'User unblocked' : 'User blocked')
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_blocked: !u.is_blocked } : u))
    }
    setUpdating(null)
  }

  async function changeRole(userId, newRole) {
    setUpdating(userId)
    const { error } = await supabase.from('users').update({ role: newRole }).eq('id', userId)
    if (error) toast.error(error.message)
    else {
      toast.success('Role updated')
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
    }
    setUpdating(null)
  }

  const filtered = users.filter(u =>
    search.trim() === '' ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  const roleColors = {
    admin:     'bg-purple-100 text-purple-800',
    affiliate: 'bg-blue-100 text-blue-800',
    customer:  'bg-stone-100 text-stone-700',
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Users <span className="text-base font-normal" style={{ color: 'var(--color-muted)' }}>({users.length})</span></h1>
        <input
          type="search"
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}
        />
      </div>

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
                {['Name / Email', 'Joined', 'Role', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 font-medium" style={{ color: 'var(--color-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center" style={{ color: 'var(--color-muted)' }}>
                    No users found.
                  </td>
                </tr>
              ) : filtered.map(u => (
                <tr key={u.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{u.full_name || '—'}</p>
                    <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--color-muted)' }}>
                    {formatDate(u.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={e => changeRole(u.id, e.target.value)}
                      disabled={updating === u.id}
                      className="rounded-lg border px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] disabled:opacity-50"
                      style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}
                    >
                      <option value="customer">customer</option>
                      <option value="affiliate">affiliate</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${u.is_blocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {u.is_blocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleBlock(u)}
                      disabled={updating === u.id}
                      className={`text-xs hover:underline disabled:opacity-50 ${u.is_blocked ? 'text-green-600' : 'text-red-500'}`}
                    >
                      {u.is_blocked ? 'Unblock' : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
