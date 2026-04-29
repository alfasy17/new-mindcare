import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'

const SUPABASE_URL = 'https://fdxdhnfwsojsfqifqsrf.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZkeGRobmZ3c29qc2ZxaWZxc3JmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0MjU5NDksImV4cCI6MjA5MjAwMTk0OX0.wEDROrSfQ1IHR1ISR1i7JuoDuwmYgB1-v6pI8ETL-8Q'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
})
