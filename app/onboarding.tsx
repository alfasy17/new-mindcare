import { useState, useRef } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native'
import { router } from 'expo-router'
import { useAppStore } from '@/store/useStore'

const slides = [
  { emoji: '💙', color: '#14B8A6', title: 'Selamat Datang di MindCare', desc: 'Teman perjalanan kesehatan mentalmu. Aman, mudah, dan selalu ada untukmu.' },
  { emoji: '📊', color: '#8B5CF6', title: 'Pantau Kondisi Mentalmu', desc: 'Track mood dan level stres harian. Lihat pola dan insight mingguan untuk memahami dirimu lebih baik.' },
  { emoji: '🧘', color: '#3B82F6', title: 'Aktivitas Self-Care', desc: 'Meditasi terpandu, jurnal, latihan napas, dan daily challenge untuk menjaga keseimbangan mentalmu.' },
  { emoji: '🤝', color: '#EC4899', title: 'Kamu Tidak Sendirian', desc: 'Terhubung dengan AI chatbot 24/7 dan komunitas yang saling mendukung.' },
]

export default function Onboarding() {
  const [idx, setIdx] = useState(0)
  const fadeAnim = useRef(new Animated.Value(1)).current
  const { setOnboarded } = useAppStore()
  const slide = slides[idx]
  const isLast = idx === slides.length - 1

  function goTo(next: number) {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setIdx(next)
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start()
    })
  }

  function done() {
    setOnboarded()
    router.replace('/(tabs)')
  }

  return (
    <View style={s.container}>
      <TouchableOpacity style={s.skip} onPress={done}>
        {!isLast && <Text style={s.skipText}>Lewati</Text>}
      </TouchableOpacity>

      <Animated.View style={[s.center, { opacity: fadeAnim }]}>
        <View style={[s.circle, { backgroundColor: slide.color }]}>
          <Text style={s.emoji}>{slide.emoji}</Text>
        </View>
        <View style={s.dots}>
          {slides.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => goTo(i)}
              style={[s.dot, i === idx ? [s.dotActive, { backgroundColor: slide.color }] : s.dotInactive]} />
          ))}
        </View>
        <Text style={s.title}>{slide.title}</Text>
        <Text style={s.desc}>{slide.desc}</Text>
      </Animated.View>

      <View style={s.actions}>
        <TouchableOpacity style={[s.btn, { backgroundColor: slide.color }]}
          onPress={isLast ? done : () => goTo(idx + 1)}>
          <Text style={s.btnText}>{isLast ? 'Mulai Sekarang 🚀' : 'Selanjutnya →'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  skip: { alignSelf: 'flex-end', padding: 20, minHeight: 56 },
  skipText: { color: '#9CA3AF', fontSize: 14, fontWeight: '500' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  circle: { width: 180, height: 180, borderRadius: 90, alignItems: 'center', justifyContent: 'center', marginBottom: 40, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 },
  emoji: { fontSize: 80 },
  dots: { flexDirection: 'row', gap: 8, marginBottom: 32 },
  dot: { height: 10, borderRadius: 5 },
  dotActive: { width: 24 },
  dotInactive: { width: 10, backgroundColor: '#E5E7EB' },
  title: { fontSize: 24, fontWeight: '700', color: '#1F2937', textAlign: 'center', marginBottom: 12, lineHeight: 32 },
  desc: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22 },
  actions: { paddingHorizontal: 24, paddingBottom: 48 },
  btn: { paddingVertical: 16, borderRadius: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, elevation: 4 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
})
