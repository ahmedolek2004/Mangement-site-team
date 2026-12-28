import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

export function useWorkspaceData() {
  const [data, setData] = useState({ tasks: [], projects: [], members: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const [tasksResult, projectsResult, membersResult] = await Promise.all([
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name, email, role, approval_status, created_at').order('full_name'),
    ])
    const failed = [tasksResult, projectsResult, membersResult].find((result) => result.error)
    if (failed) {
      setError(failed.error.message)
      setLoading(false)
      return
    }
    setError('')
    setData({ tasks: tasksResult.data ?? [], projects: projectsResult.data ?? [], members: membersResult.data ?? [] })
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
    const channel = supabase.channel(`workspace:${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [refresh])

  return { ...data, loading, error, refresh }
}
