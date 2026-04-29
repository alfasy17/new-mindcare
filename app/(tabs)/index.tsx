import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { useMoodStore, useActivityStore, useToastStore } from '@/store/useStore'
import { useMoodStoreSupabase, useActivityStoreSupabase } from '@/store/useSupabaseStore'
import { useAuth } from '@/hooks/use-auth'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'
import PageTransition from '@/components/PageTransition'

const moods = [
  { emoji: '😄', label: 'Sangat Baik', value: 5, color: '#10B981' },
  { emoji: '🙂', label: 'Baik', value: 4, color: '#84CC16' },
  { emoji: '😐', label: 'Netral', value: 3, color: '#F59E0B' },
  { emoji: '😟', label: 'Kurang', value: 2, color: '#F97316' },
  { emoji: '😢', label: 'Buruk', value: 1, color: '#EF4444' },
]

const moodEmoji = [null, '😢', '😟', '😐', '🙂', '😄']

function getStressLabel(val: number) {
  if (val <= 3) return { label: 'Rendah', color: '#10B981', msg: 'Kamu baik-baik saja 😊' }
  if (val <= 6) return { label: 'Sedang', color: '#F59E0B', msg: 'Perlu sedikit istirahat 🌿' }
  return { label: 'Tinggi', color: '#EF4444', msg: 'Yuk coba teknik relaksasi 💆' }
}

export default function MonitorScreen() {
  const scheme = useColorScheme()
  const c = Colors[scheme ?? 'light']
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [stress, setStress] = useState(5)
  const [saved, setSaved] = useState(false)

  const { userId, userName } = useAuth()
  const localMood = useMoodStore()
  const supaMood = useMoodStoreSupabase(userId)
  const { saveEntry, getWeekData } = userId ? supaMood : localMood

  const localActivity = useActivityStore()
  const supaActivity = useActivityStoreSupabase(userId)
  const { streak, getWeekStats } = userId ? supaActivity : localActivity

  const { show: showToast } = useToastStore()
  const chartData = getWeekData()
  const stressCfg = getStressLabel(stress)
  const stressLevels = [1,2,3,4,5,6,7,8,9,10]

  const validMoods = chartData.filter(d => d.mood > 0)
  const avgMoodVal = validMoods.length ? Math.round(validMoods.reduce((a, b) => a + b.mood, 0) / validMoods.length) : 0

  // --- Dynamic Insights ---
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
  const bestMoodDay = chartData.reduce((best, d) => d.mood > best.mood ? d : best, { day: '', mood: 0 })
  const worstStressDay = chartData.reduce((worst, d) => d.stress > worst.stress ? d : worst, { day: '', stress: 0 })
  const hasData = validMoods.length > 0
  const avgStressVal = chartData.filter(d => d.stress > 0).length
    ? chartData.filter(d => d.stress > 0).reduce((a, b) => a + b.stress, 0) / chartData.filter(d => d.stress > 0).length
    : 0
  const { jurnal, meditasi, challenge } = getWeekStats()

  function getInsights() {
    if (!hasData) return [
      { icon: '👋', text: 'Belum ada data minggu ini. Mulai check-in hari ini!' },
      { icon: '💡', text: 'Catat mood harianmu untuk mendapat insight yang akurat.' },
    ]
    const insights = []
    if (bestMoodDay.mood > 0) insights.push({ icon: '📈', text: `Mood terbaikmu di hari ${bestMoodDay.day} (${moods.find(m => m.value === bestMoodDay.mood)?.label})` })
    if (worstStressDay.stress >= 7) insights.push({ icon: '⚠️', text: `Stres tertinggi di hari ${worstStressDay.day} (level ${worstStressDay.stress}/10)` })
    else if (avgStressVal > 0) insights.push({ icon: '😌', text: `Rata-rata stresmu ${avgStressVal.toFixed(1)}/10 — ${avgStressVal <= 4 ? 'cukup baik!' : 'perlu perhatian'}` })
    if (jurnal === 0) insights.push({ icon: '📝', text: 'Belum ada jurnal minggu ini. Yuk mulai menulis!' })
    else insights.push({ icon: '📝', text: `Kamu sudah menulis jurnal ${jurnal}x minggu ini. Bagus!` })
    if (meditasi === 0) insights.push({ icon: '🧘', text: 'Coba meditasi untuk membantu mengurangi stres.' })
    else insights.push({ icon: '🧘', text: `Meditasi ${meditasi}x minggu ini — terus pertahankan!` })
    if (avgMoodVal >= 4) insights.push({ icon: '🌟', text: 'Mood minggu ini sangat baik! Pertahankan kebiasaan positifmu.' })
    else if (avgMoodVal > 0 && avgMoodVal <= 2) insights.push({ icon: '💙', text: 'Mood sedang kurang baik. Coba aktivitas self-care di tab Aktivitas.' })
    return insights.slice(0, 3)
  }

  const insights = getInsights()

  function handleSave() {
    if (!selectedMood) return
    saveEntry(selectedMood, stress)
    setSaved(true)
    showToast('Check-in hari ini tersimpan! 💪', 'success')
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <PageTransition>
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} showsVerticalScrollIndicator={false}>      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerDate}>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          <Text style={styles.headerTitle}>Halo, {userName} 👋</Text>
          <Text style={styles.headerSub}>Bagaimana perasaanmu hari ini?</Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakNum}>{streak}</Text>
          <Text style={styles.streakLabel}>Streak 🔥</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Mood Card */}
        <View style={[styles.card, { backgroundColor: c.card }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Mood Tracker</Text>
          <View style={styles.moodRow}>
            {moods.map(m => (
              <TouchableOpacity key={m.value} onPress={() => setSelectedMood(m.value)}
                style={[styles.moodBtn, selectedMood === m.value && { backgroundColor: m.color + '20', borderColor: m.color, borderWidth: 2, transform: [{ scale: 1.05 }] }]}>
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text style={[styles.moodLabel, { color: selectedMood === m.value ? m.color : c.subtext }]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {selectedMood && (
            <View style={[styles.moodSelected, { backgroundColor: moods.find(m => m.value === selectedMood)!.color + '15' }]}>
              <Text style={{ fontSize: 18 }}>{moods.find(m => m.value === selectedMood)?.emoji}</Text>
              <Text style={[styles.moodSelectedText, { color: moods.find(m => m.value === selectedMood)!.color }]}>
                Mood kamu: {moods.find(m => m.value === selectedMood)?.label}
              </Text>
            </View>
          )}
        </View>

        {/* Stress Card */}
        <View style={[styles.card, { backgroundColor: c.card }]}>
          <View style={styles.stressHeader}>
            <Text style={[styles.cardTitle, { color: c.text }]}>Level Stres</Text>
            <View style={[styles.stressBadge, { backgroundColor: stressCfg.color }]}>
              <Text style={styles.stressBadgeText}>{stress}</Text>
            </View>
          </View>
          <Text style={[styles.stressMsg, { color: stressCfg.color }]}>{stressCfg.label} — {stressCfg.msg}</Text>
          <View style={styles.stressSlider}>
            {stressLevels.map(l => (
              <TouchableOpacity key={l} onPress={() => setStress(l)}
                style={[styles.stressBtn, { backgroundColor: stress >= l ? stressCfg.color : c.border }]} />
            ))}
          </View>
          <View style={styles.stressLabels}>
            <Text style={[styles.stressLabelText, { color: c.subtext }]}>😌 Santai</Text>
            <Text style={[styles.stressLabelText, { color: c.subtext }]}>😰 Sangat Stres</Text>
          </View>
          {stress >= 7 && (
            <View style={styles.stressTip}>
              <Text style={styles.stressTipText}>💡 Coba teknik pernapasan 4-7-8 di menu Aktivitas.</Text>
            </View>
          )}
        </View>

        {/* Save Button */}
        <TouchableOpacity onPress={handleSave} disabled={!selectedMood}
          style={[styles.saveBtn, { backgroundColor: saved ? '#10B981' : selectedMood ? '#14B8A6' : c.border }]}>
          <Text style={[styles.saveBtnText, { color: selectedMood ? '#fff' : c.subtext }]}>
            {saved ? '✅ Tersimpan! Tetap semangat ya 💪' : 'Simpan Check-in Hari Ini'}
          </Text>
        </TouchableOpacity>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: c.card }]}>
            <Text style={[styles.summaryLabel, { color: c.subtext }]}>Rata-rata Mood</Text>
            <Text style={styles.summaryEmoji}>{moodEmoji[avgMoodVal] || '😊'}</Text>
            <Text style={[styles.summaryValue, { color: c.text }]}>{moods.find(m => m.value === avgMoodVal)?.label || 'Baik'}</Text>
            <Text style={[styles.summaryMeta, { color: c.subtext }]}>7 hari terakhir</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: c.card }]}>
            <Text style={[styles.summaryLabel, { color: c.subtext }]}>Rata-rata Stres</Text>
            <Text style={[styles.summaryBig, { color: '#F59E0B' }]}>
              {validMoods.length ? (chartData.filter(d => d.stress > 0).reduce((a, b) => a + b.stress, 0) / Math.max(chartData.filter(d => d.stress > 0).length, 1)).toFixed(1) : '-'}
            </Text>
            <Text style={[styles.summaryValue, { color: c.text }]}>Sedang</Text>
            <Text style={[styles.summaryMeta, { color: c.subtext }]}>7 hari terakhir</Text>
          </View>
        </View>

        {/* Chart */}
        <View style={[styles.card, { backgroundColor: c.card }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Riwayat Mood 7 Hari</Text>
          <View style={styles.chart}>
            {chartData.map((d, i) => {
              const mood = moods.find(m => m.value === d.mood)
              return (
                <View key={i} style={styles.chartCol}>
                  <Text style={styles.chartEmoji}>{d.mood > 0 ? moodEmoji[d.mood] : ''}</Text>
                  <View style={styles.chartBarWrap}>
                    <View style={[styles.chartBar, { height: (d.mood / 5) * 56, backgroundColor: mood?.color || c.border }]} />
                  </View>
                  <Text style={[styles.chartDay, { color: c.subtext }]}>{d.day}</Text>
                </View>
              )
            })}
          </View>
        </View>

        {/* Insight */}
        <View style={styles.insightCard}>
          <Text style={styles.insightTitle}>💡 Insight Minggu Ini</Text>
          {insights.map((item, i) => (
            <Text key={i} style={styles.insightItem}>{item.icon} {item.text}</Text>
          ))}
        </View>
      </View>
    </ScrollView>
    </PageTransition>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#14B8A6', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerDate: { color: '#CCFBF1', fontSize: 12 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 4 },
  headerSub: { color: '#CCFBF1', fontSize: 13, marginTop: 2 },
  streakBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center' },
  streakNum: { color: '#fff', fontSize: 20, fontWeight: '700' },
  streakLabel: { color: '#CCFBF1', fontSize: 11 },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  moodRow: { flexDirection: 'row', gap: 6 },
  moodBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 14, borderWidth: 2, borderColor: 'transparent', backgroundColor: '#F9FAFB' },
  moodEmoji: { fontSize: 22 },
  moodLabel: { fontSize: 9, marginTop: 4, textAlign: 'center', fontWeight: '500' },
  moodSelected: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, padding: 10, marginTop: 10 },
  moodSelectedText: { fontSize: 13, fontWeight: '600' },
  stressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  stressBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  stressBadgeText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  stressMsg: { fontSize: 13, fontWeight: '500', marginBottom: 12 },
  stressSlider: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  stressBtn: { flex: 1, height: 10, borderRadius: 5 },
  stressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  stressLabelText: { fontSize: 11 },
  stressTip: { backgroundColor: '#FEF2F2', borderRadius: 12, padding: 10, marginTop: 10 },
  stressTipText: { color: '#EF4444', fontSize: 12 },
  saveBtn: { borderRadius: 20, paddingVertical: 16, alignItems: 'center' },
  saveBtnText: { fontSize: 15, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: 12 },
  summaryCard: { flex: 1, borderRadius: 16, padding: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  summaryLabel: { fontSize: 11, fontWeight: '500', marginBottom: 6 },
  summaryEmoji: { fontSize: 28, marginBottom: 4 },
  summaryBig: { fontSize: 24, fontWeight: '700', marginBottom: 4 },
  summaryValue: { fontSize: 13, fontWeight: '600' },
  summaryMeta: { fontSize: 11, marginTop: 2 },
  chart: { flexDirection: 'row', gap: 4, alignItems: 'flex-end', height: 90 },
  chartCol: { flex: 1, alignItems: 'center', gap: 2 },
  chartEmoji: { fontSize: 12 },
  chartBarWrap: { height: 56, justifyContent: 'flex-end', width: '100%' },
  chartBar: { width: '100%', borderRadius: 4, minHeight: 2 },
  chartDay: { fontSize: 10 },
  insightCard: { backgroundColor: '#F5F3FF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#DDD6FE', marginBottom: 24 },
  insightTitle: { fontSize: 14, fontWeight: '700', color: '#7C3AED', marginBottom: 10 },
  insightItem: { fontSize: 13, color: '#6D28D9', marginBottom: 6 },
})
