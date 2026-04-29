import { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { useToastStore } from '@/store/useStore'

function ToastItem({ toast }: { toast: { id: string; message: string; type: string } }) {
  const opacity = useRef(new Animated.Value(0)).current
  const translateY = useRef(new Animated.Value(-20)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start()
  }, [])

  const bg = toast.type === 'success' ? '#10B981' : toast.type === 'error' ? '#EF4444' : '#3B82F6'
  const icon = toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'

  return (
    <Animated.View style={[s.toast, { backgroundColor: bg, opacity, transform: [{ translateY }] }]}>
      <Text style={s.icon}>{icon}</Text>
      <Text style={s.message}>{toast.message}</Text>
    </Animated.View>
  )
}

export default function ToastContainer() {
  const { toasts } = useToastStore()
  if (toasts.length === 0) return null
  return (
    <View style={s.container} pointerEvents="none">
      {toasts.map(t => <ToastItem key={t.id} toast={t} />)}
    </View>
  )
}

const s = StyleSheet.create({
  container: { position: 'absolute', top: 60, left: 16, right: 16, zIndex: 9999, gap: 8 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, elevation: 8 },
  icon: { fontSize: 16 },
  message: { color: '#fff', fontSize: 14, fontWeight: '600', flex: 1 },
})
