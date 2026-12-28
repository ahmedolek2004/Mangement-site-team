import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { hasSupabaseConfig, supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(hasSupabaseConfig)
  const [profileError, setProfileError] = useState('')

  const loadProfile = useCallback(async (userId) => {
    if (!supabase || !userId) {
      setProfile(null)
      return
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    if (error) {
      setProfileError(error.message)
      setProfile(null)
      return
    }
    setProfileError('')
    setProfile(data)
  }, [])

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    const applySession = async (nextSession) => {
      if (!active) return
      setSession(nextSession)
      if (nextSession?.user) await loadProfile(nextSession.user.id)
      else setProfile(null)
      if (active) setLoading(false)
    }

    supabase.auth.getSession().then(({ data }) => applySession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      queueMicrotask(() => applySession(nextSession))
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [loadProfile])

  useEffect(() => {
    const userId = session?.user?.id
    if (!userId || !supabase) return undefined
    const channel = supabase.channel(`profile:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${userId}` }, () => loadProfile(userId))
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [session?.user?.id, loadProfile])

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    profile,
    loading,
    profileError,
    refreshProfile: () => loadProfile(session?.user?.id),
    signOut: async () => {
      if (supabase) await supabase.auth.signOut()
    },
  }), [session, profile, loading, profileError, loadProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
