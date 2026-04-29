import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export function useAuth() {
  const [userId, setUserId] = useState<string | null>(null)
  const [userName, setUserName] = useState<string>('Pengguna')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id)
        setUserName(session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Pengguna')
      }
      setReady(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      if (session?.user) {
        setUserId(session.user.id)
        setUserName(session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Pengguna')
      } else {
        setUserId(null)
        setUserName('Pengguna')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  return { userId, userName, ready }
}
