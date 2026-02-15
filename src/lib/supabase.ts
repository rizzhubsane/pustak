import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Check if Supabase is configured
function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey)
}

// Create a mock client that returns empty data for build time
function createMockClient(): ReturnType<typeof createBrowserClient> {
  const mockHandler = {
    get(_target: unknown, prop: string): unknown {
      if (prop === 'auth') {
        return {
          getUser: async () => ({ data: { user: null }, error: null }),
          signInWithPassword: async () => ({ data: { user: null, session: null }, error: null }),
          signUp: async () => ({ data: { user: null, session: null }, error: null }),
          signOut: async () => ({ error: null }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
        }
      }
      if (prop === 'from') {
        return () => ({
          select: () => ({
            eq: function () { return this },
            neq: function () { return this },
            or: function () { return this },
            ilike: function () { return this },
            in: function () { return this },
            order: function () { return this },
            limit: function () { return this },
            single: async () => ({ data: null, error: null, count: 0 }),
            then: (resolve: (v: { data: never[]; error: null; count: number }) => void) => resolve({ data: [], error: null, count: 0 }),
          }),
          insert: () => ({ select: () => ({ single: async () => ({ data: null, error: null }) }), then: (resolve: (v: { error: null }) => void) => resolve({ error: null }) }),
          update: () => ({ eq: () => ({ then: (resolve: (v: { error: null }) => void) => resolve({ error: null }) }) }),
          delete: () => ({ eq: () => ({ then: (resolve: (v: { error: null }) => void) => resolve({ error: null }) }) }),
        })
      }
      if (prop === 'channel') {
        return () => ({
          on: function () { return this },
          subscribe: () => { },
        })
      }
      if (prop === 'removeChannel') return () => { }
      return undefined
    },
  }
  return new Proxy({}, mockHandler) as ReturnType<typeof createBrowserClient>
}

// Browser client for Client Components
export function createBrowserSupabaseClient() {
  if (!isSupabaseConfigured()) return createMockClient()
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

// Singleton browser client for reuse
let browserClient: ReturnType<typeof createBrowserClient> | null = null

export function getSupabaseBrowser() {
  if (typeof window === 'undefined') {
    return createBrowserSupabaseClient()
  }
  if (!browserClient) {
    browserClient = createBrowserSupabaseClient()
  }
  return browserClient
}
