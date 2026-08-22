import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('placeholder') &&
  supabaseUrl.startsWith('http')
)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

/**
 * Fallback in-memory database for local development and demo when Supabase credentials
 * are not yet supplied in .env
 */
const mockProfiles = [
  {
    id: 'a0000000-0000-0000-0000-000000000001',
    username: 'manikanta',
    display_name: 'Manikanta',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Web3 Builder & Social Payments Enthusiast',
    wallet_address: '0x82A451C1580E8f74a0058b88820Bcf9c3C91F2',
  },
  {
    id: 'a0000000-0000-0000-0000-000000000002',
    username: 'harsha',
    display_name: 'Harsha',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    bio: 'Web3 Developer building on Monad',
    wallet_address: '0x84E9c6B198A2fE650D757c9a4192b1a134a41A02',
  },
  {
    id: 'a0000000-0000-0000-0000-000000000003',
    username: 'trisha',
    display_name: 'Trisha',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    bio: 'Smart Contract Auditor & Researcher',
    wallet_address: '0x32F4259b1580E8f74a0058b88820Bcf9c3C49C14',
  },
  {
    id: 'a0000000-0000-0000-0000-000000000004',
    username: 'rahul',
    display_name: 'Rahul',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: 'Frontend Dev & DeFi Explorer',
    wallet_address: '0x99B141A5C1580E8f74a0058b88820Bcf9c3C77E1',
  },
  {
    id: 'a0000000-0000-0000-0000-000000000005',
    username: 'priya',
    display_name: 'Priya',
    avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    bio: 'Product Designer & Crypto Native',
    wallet_address: '0x16Ac81A5C1580E8f74a0058b88820Bcf9c3C38F9',
  },
]

/**
 * Search FlowPay profiles by username, display name, or wallet address
 */
export async function searchProfiles(query) {
  if (!query || !query.trim()) return []
  const cleanQuery = query.trim().replace(/^@/, '').toLowerCase()

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .or(`username.ilike.%${cleanQuery}%,display_name.ilike.%${cleanQuery}%,wallet_address.ilike.%${cleanQuery}%`)
        .limit(10)

      if (error) throw error
      return data || []
    } catch (err) {
      console.warn('Supabase search failed, using local directory fallback', err)
    }
  }

  // Local fallback directory search
  return mockProfiles.filter((p) =>
    p.username.toLowerCase().includes(cleanQuery) ||
    p.display_name.toLowerCase().includes(cleanQuery) ||
    p.wallet_address.toLowerCase().includes(cleanQuery)
  )
}

/**
 * Lookup profile by wallet address or username
 */
export async function findProfileByAddressOrUsername({ address, username }) {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('profiles').select('*')
      if (address) {
        query = query.ilike('wallet_address', address)
      } else if (username) {
        query = query.ilike('username', username.replace(/^@/, ''))
      }
      const { data, error } = await query.maybeSingle()
      if (!error && data) return data
    } catch (err) {
      console.warn('Error fetching profile from Supabase:', err)
    }
  }

  // Fallback match
  return mockProfiles.find((p) => 
    (address && p.wallet_address.toLowerCase() === address.toLowerCase()) ||
    (username && p.username.toLowerCase() === username.replace(/^@/, '').toLowerCase())
  ) || null
}

export default supabase
