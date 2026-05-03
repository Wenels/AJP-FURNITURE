import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  || ''
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// Singleton — prevents multiple GoTrueClient instances
let _client = null

export function getSupabase() {
  if (!_client) {
    _client = createClient(supabaseUrl, supabaseKey)
  }
  return _client
}

export const supabase = getSupabase()
