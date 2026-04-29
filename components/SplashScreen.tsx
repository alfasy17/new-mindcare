import { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'

export default function AppSplash({ onDone }: { onDone: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current
  const scale = useRef(new Animated.Value(0.8)).current

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 50, friction: 7 }),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start()
    const t = setTimeout(onDone, 2200)
    return () => clearTimeout(t)
  }, [])

  return (
    <View style={s.container}>
      <Animated.View style={[s.logoWrap, { opacity, transform: [{ scale }] }]}>
        <View style={s.circle}>
          <Text style={s.heart}>💙</Text>
        </View>
        <Text style={s.title}>MindCare</Text>
        <Text style={s.sub}>Mental Health Companion</Text>
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050F1A', alignItems: 'center', justifyContent: 'center' },
  logoWrap: { alignItems: 'center', gap: 12 },
  circle: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#0D2137', alignItems: 'center', justifyContent: 'center', shadowColor: '#14B8A6', shadowOpacity: 0.4, shadowRadius: 20, elevation: 10, marginBottom: 8 },
  heart: { fontSize: 56 },
  title: { color: '#14B8A6', fontSize: 34, fontWeight: '700', letterSpacing: 1 },
  sub: { color: 'rgba(255,255,255,0.4)', fontSize: 14 },
})
