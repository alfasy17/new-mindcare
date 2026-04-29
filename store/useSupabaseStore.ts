import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

// --- Mood Store (Supabase) ---
export function useMoodStoreSupabase(userId: string | null) {
  const [entries, setEntries] = useState<any[]>([])
  const [todayEntry, setTodayEntry] = useState<any>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (!userId) return
    supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) {
          setEntries(data)
          const today = new Date().toDateString()
          setTodayEntry(data.find(e => new Date(e.created_at).toDateString() === today) || null)
        }
        setHydrated(true)
      })
  }, [userId])

  async function saveEntry(mood: number, stress: number) {
    if (!userId) return
    const today = new Date().toDateString()
    const existing = entries.find(e => new Date(e.created_at).toDateString() === today)
    if (existing) {
      const { data } = await supabase.from('mood_entries').update({ mood, stress }).eq('id', existing.id).select().single()
      if (data) {
        setEntries(prev => prev.map(e => e.id === existing.id ? data : e))
        setTodayEntry(data)
      }
    } else {
      const { data } = await supabase.from('mood_entries').insert({ user_id: userId, mood, stress, date: today }).select().single()
      if (data) { setEntries(prev => [data, ...prev]); setTodayEntry(data) }
    }
  }

  function getWeekData() {
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      const entry = entries.find(e => new Date(e.created_at).toDateString() === d.toDateString())
      return { day: days[d.getDay()], mood: entry?.mood || 0, stress: entry?.stress || 0 }
    })
  }

  return { entries, todayEntry, hydrated, saveEntry, getWeekData }
}

// --- Journal Store (Supabase) ---
export function useJournalStoreSupabase(userId: string | null) {
  const [journals, setJournals] = useState<any[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (!userId) return
    supabase.from('journals').select('*').eq('user_id', userId).order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setJournals(data); setHydrated(true) })
  }, [userId])

  async function addJournal(text: string, tag: string) {
    if (!userId) return
    const { data } = await supabase.from('journals').insert({ user_id: userId, text, tag }).select().single()
    if (data) setJournals(prev => [data, ...prev])
  }

  return { journals, hydrated, addJournal }
}

// --- Activity Store (Supabase) ---
export function useActivityStoreSupabase(userId: string | null) {
  const [activities, setActivities] = useState<any[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (!userId) return
    supabase.from('activities').select('*').eq('user_id', userId).order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setActivities(data); setHydrated(true) })
  }, [userId])

  async function logActivity(type: string, label: string, duration: string) {
    if (!userId) return
    const { data } = await supabase.from('activities').insert({ user_id: userId, type, label, duration }).select().single()
    if (data) setActivities(prev => [data, ...prev])
  }

  const streak = (() => {
    const days = new Set(activities.map(a => new Date(a.created_at).toDateString()))
    let count = 0
    const d = new Date()
    while (days.has(d.toDateString())) { count++; d.setDate(d.getDate() - 1) }
    return count
  })()

  function getWeekStats() {
    const week = activities.filter(a => (Date.now() - new Date(a.created_at).getTime()) < 7 * 86400000)
    return {
      jurnal: week.filter(a => a.type === 'jurnal').length,
      meditasi: week.filter(a => a.type === 'meditasi').length,
      challenge: week.filter(a => a.type === 'challenge').length,
    }
  }

  return { activities, hydrated, logActivity, streak, getWeekStats }
}
