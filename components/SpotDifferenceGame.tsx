import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'

const levels = [
  {
    name: 'Taman Bunga',
    emoji: '🌸',
    desc: 'Temukan 5 perbedaan di taman bunga',
    total: 5,
    left: [
      { id: 0, emoji: '🌸', top: 30, left: 20, size: 40 },
      { id: 1, emoji: '🌻', top: 30, left: 80, size: 40 },
      { id: 2, emoji: '🌿', top: 100, left: 50, size: 40 },
      { id: 3, emoji: '🦋', top: 10, left: 140, size: 30 },
      { id: 4, emoji: '☀️', top: 5, left: 5, size: 35 },
      { id: 5, emoji: '🐝', top: 80, left: 130, size: 30 },
      { id: 6, emoji: '🌱', top: 130, left: 20, size: 35 },
      { id: 7, emoji: '🍃', top: 130, left: 120, size: 35 },
    ],
    right: [
      { id: 0, emoji: '🌺', top: 30, left: 20, size: 40, diff: true },   // beda: 🌸→🌺
      { id: 1, emoji: '🌻', top: 30, left: 80, size: 40, diff: false },
      { id: 2, emoji: '🌿', top: 100, left: 50, size: 40, diff: false },
      { id: 3, emoji: '🦋', top: 10, left: 140, size: 30, diff: false },
      { id: 4, emoji: '🌙', top: 5, left: 5, size: 35, diff: true },     // beda: ☀️→🌙
      { id: 5, emoji: '🐛', top: 80, left: 130, size: 30, diff: true },  // beda: 🐝→🐛
      { id: 6, emoji: '🌱', top: 130, left: 20, size: 35, diff: false },
      { id: 7, emoji: '🍂', top: 130, left: 120, size: 35, diff: true }, // beda: 🍃→🍂
    ],
    hiddenRight: [
      { id: 8, diff: true },  // item hilang di kanan
    ]
  },
  {
    name: 'Kafe Cozy',
    emoji: '☕',
    desc: 'Temukan 5 perbedaan di kafe',
    total: 5,
    left: [
      { id: 0, emoji: '☕', top: 40, left: 30, size: 45 },
      { id: 1, emoji: '🍰', top: 40, left: 110, size: 40 },
      { id: 2, emoji: '📚', top: 110, left: 20, size: 40 },
      { id: 3, emoji: '🪴', top: 10, left: 130, size: 40 },
      { id: 4, emoji: '🕯️', top: 100, left: 120, size: 35 },
      { id: 5, emoji: '🎵', top: 10, left: 60, size: 30 },
      { id: 6, emoji: '🧁', top: 130, left: 80, size: 35 },
    ],
    right: [
      { id: 0, emoji: '🍵', top: 40, left: 30, size: 45, diff: true },   // beda: ☕→🍵
      { id: 1, emoji: '🍰', top: 40, left: 110, size: 40, diff: false },
      { id: 2, emoji: '📖', top: 110, left: 20, size: 40, diff: true },  // beda: 📚→📖
      { id: 3, emoji: '🪴', top: 10, left: 130, size: 40, diff: false },
      { id: 4, emoji: '💡', top: 100, left: 120, size: 35, diff: true }, // beda: 🕯️→💡
      { id: 5, emoji: '🎵', top: 10, left: 60, size: 30, diff: false },
      { id: 6, emoji: '🍩', top: 130, left: 80, size: 35, diff: true },  // beda: 🧁→🍩
    ],
    hiddenRight: [{ id: 7, diff: true }]
  },
]

export default function SpotDifferenceGame({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [levelIdx, setLevelIdx] = useState<number | null>(null)
  const [found, setFound] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)

  function tapRight(id: number, isDiff: boolean) {
    if (found.includes(id)) return
    if (isDiff) {
      setFound(f => [...f, id])
    } else {
      setWrong(id)
      setTimeout(() => setWrong(null), 800)
    }
  }

  if (levelIdx === null) return (
    <ScrollView style={[st.container, { backgroundColor: c.background }]}>
      <View style={[st.header, { backgroundColor: '#8B5CF6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={st.back}>← Kembali</Text></TouchableOpacity>
        <Text style={st.headerTitle}>🔍 Spot the Difference</Text>
        <Text style={st.headerSub}>Temukan semua perbedaan!</Text>
      </View>
      <View style={st.content}>
        {levels.map((l, i) => (
          <TouchableOpacity key={i} onPress={() => { setLevelIdx(i); setFound([]) }}
            style={[st.card, { backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
            <View style={[st.levelIcon, { backgroundColor: '#F5F3FF' }]}>
              <Text style={{ fontSize: 36 }}>{l.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[st.levelName, { color: c.text }]}>{l.name}</Text>
              <Text style={[st.levelDesc, { color: c.subtext }]}>{l.desc}</Text>
            </View>
            <Text style={{ color: c.subtext, fontSize: 22 }}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )

  const level = levels[levelIdx]
  const won = found.length >= level.total

  return (
    <ScrollView style={[st.container, { backgroundColor: c.background }]}>
      <View style={[st.header, { backgroundColor: '#8B5CF6' }]}>
        <TouchableOpacity onPress={() => setLevelIdx(null)}><Text style={st.back}>← Pilih Level</Text></TouchableOpacity>
        <Text style={st.headerTitle}>🔍 {level.name}</Text>
        <Text style={st.headerSub}>Ditemukan: {found.length}/{level.total}</Text>
      </View>
      <View style={st.content}>
        {won && (
          <View style={st.wonBanner}>
            <Text style={st.wonText}>🎉 Semua perbedaan ditemukan! Hebat!</Text>
          </View>
        )}

        <View style={[st.card, { backgroundColor: c.card }]}>
          <Text style={[st.hint, { color: c.subtext }]}>💡 Ketuk gambar KANAN untuk menandai perbedaan</Text>
          <View style={st.imagesRow}>
            {/* Left image - original */}
            <View style={st.imageBox}>
              <Text style={[st.imageLabel, { color: c.subtext }]}>Gambar A</Text>
              <View style={[st.canvas, { backgroundColor: c.background }]}>
                {level.left.map(item => (
                  <Text key={item.id} style={[st.item, { top: item.top, left: item.left, fontSize: item.size * 0.7 }]}>
                    {item.emoji}
                  </Text>
                ))}
              </View>
            </View>

            {/* Right image - with differences */}
            <View style={st.imageBox}>
              <Text style={[st.imageLabel, { color: c.subtext }]}>Gambar B</Text>
              <View style={[st.canvas, { backgroundColor: c.background }]}>
                {level.right.map(item => (
                  <TouchableOpacity key={item.id} onPress={() => tapRight(item.id, item.diff)}
                    style={[st.itemBtn, { top: item.top, left: item.left }]}>
                    <Text style={[st.item, { fontSize: item.size * 0.7, position: 'relative', top: 0, left: 0 },
                      found.includes(item.id) && st.foundItem,
                      wrong === item.id && st.wrongItem,
                    ]}>
                      {item.emoji}
                    </Text>
                    {found.includes(item.id) && (
                      <View style={st.foundBadge}><Text style={{ fontSize: 10 }}>✓</Text></View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Found list */}
        <View style={[st.card, { backgroundColor: c.card }]}>
          <Text style={[st.sectionTitle, { color: c.text }]}>Perbedaan Ditemukan</Text>
          <View style={st.foundList}>
            {Array.from({ length: level.total }, (_, i) => (
              <View key={i} style={[st.foundDot, { backgroundColor: i < found.length ? '#8B5CF6' : c.border }]}>
                <Text style={{ color: i < found.length ? '#fff' : c.subtext, fontSize: 12, fontWeight: '700' }}>
                  {i < found.length ? '✓' : i + 1}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity onPress={() => { setFound([]); setLevelIdx(levelIdx) }} style={st.resetBtn}>
          <Text style={st.resetBtnText}>🔄 Main Lagi</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const st = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24 },
  back: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  levelIcon: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  levelName: { fontSize: 15, fontWeight: '700' },
  levelDesc: { fontSize: 12, marginTop: 2 },
  wonBanner: { backgroundColor: '#F5F3FF', borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#DDD6FE' },
  wonText: { color: '#7C3AED', fontWeight: '700', fontSize: 14 },
  hint: { fontSize: 12, marginBottom: 12, textAlign: 'center' },
  imagesRow: { flexDirection: 'row', gap: 8 },
  imageBox: { flex: 1 },
  imageLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center', marginBottom: 6 },
  canvas: { height: 180, borderRadius: 14, position: 'relative', overflow: 'hidden' },
  item: { position: 'absolute' },
  itemBtn: { position: 'absolute' },
  foundItem: { opacity: 0.5 },
  wrongItem: { opacity: 0.3 },
  foundBadge: { position: 'absolute', top: -4, right: -4, width: 16, height: 16, backgroundColor: '#8B5CF6', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 12 },
  foundList: { flexDirection: 'row', gap: 10 },
  foundDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  resetBtn: { backgroundColor: '#F3F4F6', paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginBottom: 24 },
  resetBtnText: { fontSize: 14, fontWeight: '600', color: '#374151' },
})
