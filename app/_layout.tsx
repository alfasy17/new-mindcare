import { useEffect, useState } from 'react'
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack, router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { View, Platform } from 'react-native'
import 'react-native-reanimated'
import { useColorScheme } from '@/hooks/use-color-scheme'
import {
  useMoodStore, useJournalStore, useActivityStore,
  useChallengeStore, useForumStore, useAppStore
} from '@/store/useStore'
import { supabase } from '@/lib/supabase'
import ToastContainer from '@/components/Toast'
import AppSplash from '@/components/SplashScreen'

export const unstable_settings = { anchor: '(tabs)' }

export default function RootLayout() {
  const colorScheme = useColorScheme()
  const [appState, setAppState] = useState<'splash' | 'ready'>('splash')

  // Inject custom scrollbar CSS for web
  useEffect(() => {
    if (Platform.OS !== 'web') return
    const style = document.createElement('style')
    style.textContent = `
      ::-webkit-scrollbar { width: 4px; height: 4px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: rgba(20, 184, 166, 0.3); border-radius: 4px; }
      ::-webkit-scrollbar-thumb:hover { background: rgba(20, 184, 166, 0.6); }
      * { scrollbar-width: thin; scrollbar-color: rgba(20,184,166,0.3) transparent; }
    `
    document.head.appendChild(style)
    return () => { document.head.removeChild(style) }
  }, [])

  const { hydrate: hydrateMood } = useMoodStore()
  const { hydrate: hydrateJournal } = useJournalStore()
  const { hydrate: hydrateActivity } = useActivityStore()
  const { hydrate: hydrateChallenge } = useChallengeStore()
  const { hydrate: hydrateForum } = useForumStore()
  const { hydrate: hydrateApp, onboarded } = useAppStore()

  useEffect(() => {
    Promise.all([
      hydrateMood(), hydrateJournal(), hydrateActivity(),
      hydrateChallenge(), hydrateForum(), hydrateApp(),
    ])
  }, [])

  useEffect(() => {
    if (appState !== 'ready') return

    // Cek session Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!onboarded) {
        router.replace('/onboarding')
      } else if (!session) {
        router.replace('/auth')
      } else {
        router.replace('/(tabs)')
      }
    })

    // Listen perubahan auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        router.replace('/auth')
      } else if (event === 'SIGNED_IN') {
        router.replace('/(tabs)')
      }
    })

    return () => subscription.unsubscribe()
  }, [appState])

  if (appState === 'splash') {
    return <AppSplash onDone={() => setAppState('ready')} />
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={{ flex: 1 }}>
        <Stack>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="auth" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <ToastContainer />
      </View>
      <StatusBar style="auto" />
    </ThemeProvider>
  )
}
