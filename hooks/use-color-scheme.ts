import { useColorScheme as useSystemColorScheme } from 'react-native'
import { useThemeStore } from '@/store/useThemeStore'

export function useColorScheme(): 'light' | 'dark' {
  const system = useSystemColorScheme()
  const { override } = useThemeStore()
  return override ?? system ?? 'light'
}
