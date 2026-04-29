import { useEffect, useState } from 'react'
import { useColorScheme as useRNColorScheme } from 'react-native'
import { useThemeStore } from '@/store/useThemeStore'

export function useColorScheme(): 'light' | 'dark' {
  const [hasHydrated, setHasHydrated] = useState(false)
  const colorScheme = useRNColorScheme()
  const { override } = useThemeStore()

  useEffect(() => { setHasHydrated(true) }, [])

  return (override ?? (hasHydrated ? colorScheme : 'light') ?? 'light') as 'light' | 'dark'
}
