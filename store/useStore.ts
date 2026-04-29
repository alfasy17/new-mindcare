import { create } from 'zustand'
import AsyncStorage from '@react-native-async-storage/async-storage'

// --- Persist helper ---
async function persist(key: string, data: any) {
  try { await AsyncStorage.setItem(key, JSON.stringify(data)) } catch {}
}
async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const v = await AsyncStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
}

// --- Mood Store ---
interface MoodEntry { id: string; mood: number; stress: number; date: string }
interface MoodStore {
  entries: MoodEntry[]
  todayEntry: MoodEntry | null
  hydrated: boolean
  hydrate: () => Promise<void>
  saveEntry: (mood: number, stress: number) => void
  getWeekData: () => { day: string; mood: number; stress: number }[]
}

export const useMoodStore = create<MoodStore>((set, get) => ({
  entries: [], todayEntry: null, hydrated: false,
  hydrate: async () => {
    const entries = await load<MoodEntry[]>('mc_mood', [])
    const today = new Date().toDateString()
    const todayEntry = entries.find(e => e.date === today) || null
    set({ entries, todayEntry, hydrated: true })
  },
  saveEntry: (mood, stress) => {
    const today = new Date().toDateString()
    const entry: MoodEntry = { id: Date.now().toString(), mood, stress, date: today }
    const entries = [...get().entries.filter(e => e.date !== today), entry]
    set({ entries, todayEntry: entry })
    persist('mc_mood', entries)
  },
  getWeekData: () => {
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      const entry = get().entries.find(e => e.date === d.toDateString())
      return { day: days[d.getDay()], mood: entry?.mood || 0, stress: entry?.stress || 0 }
    })
  },
}))

// --- Journal Store ---
interface Journal { id: string; text: string; tag: string; date: string }
interface JournalStore {
  journals: Journal[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addJournal: (text: string, tag: string) => void
}

export const useJournalStore = create<JournalStore>((set, get) => ({
  journals: [], hydrated: false,
  hydrate: async () => {
    const journals = await load<Journal[]>('mc_journals', [])
    set({ journals, hydrated: true })
  },
  addJournal: (text, tag) => {
    const entry: Journal = { id: Date.now().toString(), text, tag, date: new Date().toISOString() }
    const journals = [entry, ...get().journals]
    set({ journals })
    persist('mc_journals', journals)
  },
}))

// --- Activity Store ---
interface Activity { id: string; type: string; label: string; duration: string; date: string }
interface ActivityStore {
  activities: Activity[]
  streak: number
  hydrated: boolean
  hydrate: () => Promise<void>
  logActivity: (type: string, label: string, duration: string) => void
  getWeekStats: () => { jurnal: number; meditasi: number; challenge: number }
}

export const useActivityStore = create<ActivityStore>((set, get) => ({
  activities: [], streak: 0, hydrated: false,
  hydrate: async () => {
    const activities = await load<Activity[]>('mc_activities', [])
    const streak = await load<number>('mc_streak', 0)
    set({ activities, streak, hydrated: true })
  },
  logActivity: (type, label, duration) => {
    const entry: Activity = { id: Date.now().toString(), type, label, duration, date: new Date().toISOString() }
    const activities = [entry, ...get().activities]
    const streak = get().streak + 1
    set({ activities, streak })
    persist('mc_activities', activities)
    persist('mc_streak', streak)
  },
  getWeekStats: () => {
    const week = get().activities.filter(a => (Date.now() - new Date(a.date).getTime()) < 7 * 86400000)
    return {
      jurnal: week.filter(a => a.type === 'jurnal').length,
      meditasi: week.filter(a => a.type === 'meditasi').length,
      challenge: week.filter(a => a.type === 'challenge').length,
    }
  },
}))

// --- Challenge Store ---
interface ChallengeStore {
  points: number
  done: Record<number, string>
  hydrated: boolean
  hydrate: () => Promise<void>
  completeChallenge: (idx: number, pts: number) => boolean
  isDoneToday: (idx: number) => boolean
}

export const useChallengeStore = create<ChallengeStore>((set, get) => ({
  points: 0, done: {}, hydrated: false,
  hydrate: async () => {
    const points = await load<number>('mc_points', 0)
    const done = await load<Record<number, string>>('mc_done', {})
    set({ points, done, hydrated: true })
  },
  completeChallenge: (idx, pts) => {
    if (get().isDoneToday(idx)) return false
    const points = get().points + pts
    const done = { ...get().done, [idx]: new Date().toDateString() }
    set({ points, done })
    persist('mc_points', points)
    persist('mc_done', done)
    return true
  },
  isDoneToday: (idx) => get().done[idx] === new Date().toDateString(),
}))

// --- Forum Store ---
interface Thread { id: string; title: string; tag: string; replies: number; likes: number; time: string; hot: boolean }
interface ForumStore {
  threads: Thread[]
  hydrated: boolean
  hydrate: () => Promise<void>
  addThread: (title: string, tag: string) => void
  likeThread: (id: string) => void
}

const defaultThreads: Thread[] = [
  { id: '1', title: 'Cara mengatasi overthinking sebelum tidur', replies: 24, likes: 47, tag: 'Anxiety', time: '2 jam lalu', hot: true },
  { id: '2', title: 'Tips work-life balance untuk remote worker', replies: 18, likes: 35, tag: 'Self-Care', time: '5 jam lalu', hot: false },
  { id: '3', title: 'Bagaimana cara cerita ke orang tua tentang mental health?', replies: 31, likes: 62, tag: 'Keluarga', time: '1 hari lalu', hot: true },
]

export const useForumStore = create<ForumStore>((set, get) => ({
  threads: defaultThreads, hydrated: false,
  hydrate: async () => {
    const threads = await load<Thread[]>('mc_forum', defaultThreads)
    set({ threads, hydrated: true })
  },
  addThread: (title, tag) => {
    const t: Thread = { id: Date.now().toString(), title, tag, replies: 0, likes: 0, time: 'Baru saja', hot: false }
    const threads = [t, ...get().threads]
    set({ threads })
    persist('mc_forum', threads)
  },
  likeThread: (id) => {
    const threads = get().threads.map(t => t.id === id ? { ...t, likes: t.likes + 1 } : t)
    set({ threads })
    persist('mc_forum', threads)
  },
}))

// --- App State Store (onboarding, user) ---
interface AppStore {
  onboarded: boolean
  hydrated: boolean
  hydrate: () => Promise<void>
  setOnboarded: () => void
}

export const useAppStore = create<AppStore>((set) => ({
  onboarded: false, hydrated: false,
  hydrate: async () => {
    const onboarded = await load<boolean>('mc_onboarded', false)
    set({ onboarded, hydrated: true })
  },
  setOnboarded: () => {
    set({ onboarded: true })
    persist('mc_onboarded', true)
  },
}))

// --- Toast Store ---
interface Toast { id: string; message: string; type: 'success' | 'error' | 'info' }
interface ToastStore {
  toasts: Toast[]
  show: (message: string, type?: Toast['type']) => void
  remove: (id: string) => void
}

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],
  show: (message, type = 'success') => {
    const id = Date.now().toString()
    set(s => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => get().remove(id), 3000)
  },
  remove: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}))
