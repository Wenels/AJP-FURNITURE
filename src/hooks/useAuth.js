import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabase'

export function useAuth() {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  // Keep a ref to the current user so token-refresh events
  // can preserve the existing role without a stale closure.
  const userRef = useRef(null)
  useEffect(() => { userRef.current = user }, [user])

  const fetchUserWithRole = useCallback(async (authUser) => {
    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 5000)
      )
      const query = supabase
        .from('users')
        .select('role, full_name, phone_number, is_blocked')
        .eq('id', authUser.id)
        .single()
      const { data } = await Promise.race([query, timeout])
      return { ...authUser, ...(data || {}) }
    } catch {
      // If the DB query fails, fall back to the current user's
      // role rather than wiping it, so isAdmin stays true.
      const existing = userRef.current
      if (existing?.role) return { ...authUser, role: existing.role }
      return authUser
    }
  }, [])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {

        if (event === 'SIGNED_OUT') {
          setUser(null)
          setLoading(false)
          return
        }

        // Only do a full profile fetch on session start.
        // TOKEN_REFRESHED / USER_UPDATED just swap the JWT — they
        // must NOT wipe the role by re-querying the users table,
        // because a slow or failed query would set isAdmin = false
        // mid-session and kick the admin back to the homepage.
        if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
          if (session?.user) {
            setUser(await fetchUserWithRole(session.user))
          }
          setLoading(false)
          return
        }

        // For every other event (TOKEN_REFRESHED, USER_UPDATED, etc.)
        // just merge the fresh session data onto the existing user so
        // the role is never lost.
        if (session?.user) {
          setUser(prev => prev ? { ...prev, ...session.user, role: prev.role } : null)
        }
        setLoading(false)
      }
    )

    return () => subscription?.unsubscribe()
  }, [fetchUserWithRole])

  const signUp = useCallback(async (email, password, fullName) => {
    setLoading(true); setError(null)
    const { data, error: err } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName } },
    })
    if (err) { setError(err.message); setLoading(false); return { success: false, error: err.message } }
    if (data.user) {
      await supabase.from('users').upsert(
        { id: data.user.id, email, full_name: fullName, role: 'customer' },
        { onConflict: 'id' }
      )
      setUser(await fetchUserWithRole(data.user))
    }
    setLoading(false)
    return { success: true }
  }, [fetchUserWithRole])

  const signIn = useCallback(async (email, password) => {
    setLoading(true); setError(null)
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) { setError(err.message); setLoading(false); return { success: false, error: err.message } }
    if (data.user) setUser(await fetchUserWithRole(data.user))
    setLoading(false)
    return { success: true }
  }, [fetchUserWithRole])

  const signOut = useCallback(async () => {
    setLoading(true)
    await supabase.auth.signOut()
    setUser(null)
    setLoading(false)
    return { success: true }
  }, [])

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isAdmin:         user?.role === 'admin',
    isAffiliate:     user?.role === 'affiliate',
    signUp,
    signIn,
    signOut,
  }
}