import { useState, useEffect, useRef } from 'react'
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, BackHandler } from 'react-native'
import { useJournalStore, useActivityStore, useChallengeStore, useToastStore } from '@/store/useStore'
import { useJournalStoreSupabase, useActivityStoreSupabase } from '@/store/useSupabaseStore'
import { useAuth } from '@/hooks/use-auth'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'
import PageTransition from '@/components/PageTransition'

const activityCards = [
  { id: 'jurnal', emoji: '📝', label: 'Tulis Jurnal', desc: 'Ceritakan harimu', color: '#8B5CF6' },
  { id: 'meditasi', emoji: '🧘', label: 'Meditasi', desc: 'Tenangkan pikiran', color: '#14B8A6' },
  { id: 'napas', emoji: '💨', label: 'Atur Napas', desc: 'Teknik pernapasan', color: '#3B82F6' },
  { id: 'challenge', emoji: '🎯', label: 'Challenge', desc: 'Tugas kecil harian', color: '#F97316' },
]

const meditasiList = [
  { title: 'Meditasi Pemula', duration: '5 menit', secs: 300, emoji: '🌱', color: '#14B8A6' },
  { title: 'Relaksasi Tubuh', duration: '10 menit', secs: 600, emoji: '🌊', color: '#3B82F6' },
  { title: 'Meditasi Tidur', duration: '15 menit', secs: 900, emoji: '🌙', color: '#6366F1' },
  { title: 'Fokus & Konsentrasi', duration: '8 menit', secs: 480, emoji: '🎯', color: '#F59E0B' },
]

const journalPrompts = [
  'Apa 3 hal yang membuatmu bersyukur hari ini?',
  'Apa tantangan terbesar yang kamu hadapi hari ini?',
  'Bagaimana perasaanmu sekarang, dan mengapa?',
  'Apa yang ingin kamu capai besok?',
]

const challenges = [
  { title: 'Syukur Pagi', desc: 'Sebutkan 3 hal yang bikin kamu bersyukur', emoji: '🙏', points: 10 },
  { title: 'Hubungi Seseorang', desc: 'Kirim pesan ke teman yang lama tidak dihubungi', emoji: '💌', points: 15 },
  { title: 'Jalan Kaki 10 Menit', desc: 'Luangkan waktu berjalan santai di luar', emoji: '🚶', points: 20 },
  { title: 'Digital Detox 1 Jam', desc: 'Jauhkan diri dari gadget selama 1 jam', emoji: '📵', points: 25 },
]

const techniques = {
  '478': { name: '4-7-8', phases: ['Tarik Napas', 'Tahan', 'Buang Napas'], durations: [4, 7, 8] },
  box: { name: 'Box Breathing', phases: ['Tarik Napas', 'Tahan', 'Buang Napas', 'Tahan'], durations: [4, 4, 4, 4] },
}

function Jurnal({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [text, setText] = useState('')
  const [tag, setTag] = useState('pagi')
  const [saved, setSaved] = useState(false)
  const [promptIdx] = useState(Math.floor(Math.random() * journalPrompts.length))
  const [selectedJournal, setSelectedJournal] = useState<any>(null)
  const { userId } = useAuth()
  const localJournal = useJournalStore()
  const supaJournal = useJournalStoreSupabase(userId)
  const { journals, addJournal } = userId ? supaJournal : localJournal

  const localActivity = useActivityStore()
  const supaActivity = useActivityStoreSupabase(userId)
  const { logActivity } = userId ? supaActivity : localActivity
  const { show: showToast } = useToastStore()
  const tagEmoji: Record<string, string> = { pagi: '🌅', siang: '☀️', malam: '🌙' }

  function handleSave() {
    if (!text.trim()) return
    addJournal(text, tag); logActivity('jurnal', 'Tulis Jurnal', '~5 mnt')
    setSaved(true)
    showToast('Jurnal tersimpan 📝', 'success')
    setTimeout(() => { setSaved(false); setText('') }, 1500)
  }

  // Detail view
  if (selectedJournal) return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#8B5CF6' }]}>
        <TouchableOpacity onPress={() => setSelectedJournal(null)}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>{tagEmoji[selectedJournal.tag] || '📝'} Jurnal</Text>
        <Text style={s.headerSub}>{new Date(selectedJournal.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Text>
      </View>
      <View style={s.content}>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <View style={[s.tagPillSmall, { backgroundColor: '#F5F3FF', alignSelf: 'flex-start', marginBottom: 12 }]}>
            <Text style={{ color: '#8B5CF6', fontSize: 12, fontWeight: '600' }}>{tagEmoji[selectedJournal.tag]} {selectedJournal.tag.charAt(0).toUpperCase() + selectedJournal.tag.slice(1)}</Text>
          </View>
          <Text style={[s.journalDetailText, { color: c.text }]}>{selectedJournal.text}</Text>
        </View>
      </View>
    </ScrollView>
  )

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#8B5CF6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>📝 Tulis Jurnal</Text>
        <Text style={s.headerSub}>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
      </View>
      <View style={s.content}>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.label, { color: c.subtext }]}>WAKTU</Text>
          <View style={s.tagRow}>
            {['pagi','siang','malam'].map(t => (
              <TouchableOpacity key={t} onPress={() => setTag(t)}
                style={[s.tagBtn, { backgroundColor: tag === t ? '#8B5CF6' : c.background }]}>
                <Text style={[s.tagText, { color: tag === t ? '#fff' : c.subtext }]}>{tagEmoji[t]} {t.charAt(0).toUpperCase()+t.slice(1)}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={s.promptBox}>
            <Text style={s.promptLabel}>💭 PROMPT HARI INI</Text>
            <Text style={s.promptText}>"{journalPrompts[promptIdx]}"</Text>
          </View>
          <TextInput value={text} onChangeText={setText} multiline placeholder="Mulai menulis di sini... Tidak ada yang menghakimi 💜"
            placeholderTextColor={c.subtext} style={[s.textarea, { color: c.text }]} />
          <View style={s.saveRow}>
            <Text style={[s.charCount, { color: c.subtext }]}>{text.length} karakter</Text>
            <TouchableOpacity onPress={handleSave} style={[s.saveBtn, { backgroundColor: text.trim() ? '#8B5CF6' : c.border }]}>
              <Text style={s.saveBtnText}>{saved ? '✅ Tersimpan' : 'Simpan'}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>Jurnal Sebelumnya</Text>
          {journals.length === 0
            ? <Text style={[s.empty, { color: c.subtext }]}>Belum ada jurnal. Mulai tulis sekarang! ✍️</Text>
            : journals.map(j => (
              <TouchableOpacity key={j.id} onPress={() => setSelectedJournal(j)} style={s.journalItem}>
                <View style={s.journalIcon}><Text style={{ fontSize: 18 }}>{tagEmoji[j.tag] || '📝'}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.journalDate, { color: c.subtext }]}>{new Date(j.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}</Text>
                  <Text style={[s.journalText, { color: c.text }]} numberOfLines={2}>{j.text}</Text>
                </View>
                <Text style={[{ color: c.subtext, fontSize: 18 }]}>›</Text>
              </TouchableOpacity>
            ))
          }
        </View>
      </View>
    </ScrollView>
  )
}

function Meditasi({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [active, setActive] = useState<number | null>(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const [guideIdx, setGuideIdx] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const guideRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const pulseAnim = useRef(new (require('react-native').Animated.Value)(1)).current
  const soundRef = useRef<any>(null)
  const { userId } = useAuth()
  const localActivity = useActivityStore()
  const supaActivity = useActivityStoreSupabase(userId)
  const { logActivity } = userId ? supaActivity : localActivity
  const { show: showToast } = useToastStore()

  function startSession(idx: number) { setActive(idx); setTimeLeft(meditasiList[idx].secs); setRunning(false) }

  const guideTexts = [
    'Fokus pada napasmu... 🌬️',
    'Lepaskan semua pikiran... ✨',
    'Rasakan ketenangan... 🌊',
    'Biarkan tubuhmu rileks... 💆',
    'Kamu aman dan tenang... 💜',
    'Tarik napas perlahan... 🌿',
    'Buang semua ketegangan... 🍃',
  ]

  function startPulse() {
    const { Animated } = require('react-native')
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    ).start()
  }

  function stopPulse() {
    const { Animated } = require('react-native')
    pulseAnim.stopAnimation()
    Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start()
  }

  async function playAmbient(color: string) {
    try {
      const { Audio } = await import('expo-av')
      const url = color === '#14B8A6'
        ? 'https://www.orangefreesounds.com/wp-content/uploads/2016/04/Rainforest-sounds.mp3'
        : color === '#3B82F6'
        ? 'https://orangefreesounds.com/wp-content/uploads/2025/11/Relaxing-music-with-ocean-sounds.mp3'
        : color === '#6366F1'
        ? 'https://www.orangefreesounds.com/wp-content/uploads/2021/12/Tibetan-bowl-meditation-music.mp3'
        : 'https://www.orangefreesounds.com/wp-content/uploads/2020/07/Free-meditation-music.mp3'
      const { sound } = await Audio.Sound.createAsync({ uri: url }, { shouldPlay: true, isLooping: true, volume: 0.4 })
      soundRef.current = sound
    } catch {}
  }

  async function stopAmbient() {
    try { await soundRef.current?.stopAsync(); await soundRef.current?.unloadAsync(); soundRef.current = null } catch {}
  }

  function togglePlay() {
    if (running) {
      clearInterval(intervalRef.current!); clearInterval(guideRef.current!)
      setRunning(false); stopPulse(); stopAmbient()
    } else {
      setRunning(true); startPulse()
      if (active !== null) playAmbient(meditasiList[active].color)
      guideRef.current = setInterval(() => setGuideIdx(i => (i + 1) % guideTexts.length), 4000)
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current!); clearInterval(guideRef.current!)
            setRunning(false); stopPulse(); stopAmbient()
            if (active !== null) {
              logActivity('meditasi', meditasiList[active].title, meditasiList[active].duration)
              showToast(`Meditasi selesai! Luar biasa 🧘`, 'success')
            }
            return 0
          }
          return t - 1
        })
      }, 1000)
    }
  }

  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (guideRef.current) clearInterval(guideRef.current)
    stopAmbient()
  }, [])
  const fmt = (s: number) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`

  if (active !== null) {
    const m = meditasiList[active]
    const progress = 1 - timeLeft / m.secs
    const { Animated } = require('react-native')
    return (
      <ScrollView style={[s.container, { backgroundColor: c.background }]}>
        <View style={[s.header, { backgroundColor: m.color }]}>
          <TouchableOpacity onPress={() => { setActive(null); clearInterval(intervalRef.current!); clearInterval(guideRef.current!); setRunning(false); stopPulse(); stopAmbient() }}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
          <Text style={s.headerTitle}>{m.emoji} {m.title}</Text>
          <Text style={s.headerSub}>{m.duration}</Text>
        </View>
        <View style={s.content}>
          <View style={[s.card, { backgroundColor: c.card, alignItems: 'center', gap: 20, paddingVertical: 32 }]}>
            {/* Animated pulse circle */}
            <View style={{ alignItems: 'center', justifyContent: 'center', width: 200, height: 200 }}>
              <Animated.View style={[s.pulseOuter, { backgroundColor: m.color + '20', transform: [{ scale: pulseAnim }] }]} />
              <Animated.View style={[s.pulseMiddle, { backgroundColor: m.color + '40', transform: [{ scale: pulseAnim }] }]} />
              <View style={[s.timerCircle, { backgroundColor: m.color + '15', borderColor: m.color, borderWidth: 3 }]}>
                <Text style={s.timerEmoji}>{m.emoji}</Text>
                <Text style={[s.timerText, { color: c.text }]}>{fmt(timeLeft)}</Text>
                <Text style={[s.timerSub, { color: c.subtext }]}>tersisa</Text>
              </View>
            </View>

            {/* Progress bar */}
            <View style={[s.progressBar, { backgroundColor: c.border }]}>
              <View style={[s.progressFill, { width: `${progress * 100}%` as any, backgroundColor: m.color }]} />
            </View>

            {/* Guide text */}
            <View style={[s.guideBox, { backgroundColor: m.color + '15', borderColor: m.color + '40' }]}>
              <Text style={[s.guideText, { color: m.color }]}>
                {running ? guideTexts[guideIdx] : timeLeft === 0 ? '🎉 Sesi selesai! Luar biasa!' : '✨ Siap untuk memulai meditasi?'}
              </Text>
            </View>

            {running && (
              <Text style={[s.ambientNote, { color: c.subtext }]}>🎵 Suara alam sedang diputar</Text>
            )}

            <TouchableOpacity onPress={togglePlay} disabled={timeLeft === 0}
              style={[s.playBtn, { backgroundColor: timeLeft === 0 ? c.border : m.color }]}>
              <Text style={s.playBtnText}>{running ? '⏸ Pause' : '▶ Mulai'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    )
  }

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#14B8A6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>🧘 Meditasi Terpandu</Text>
        <Text style={s.headerSub}>Pilih sesi yang sesuai kebutuhanmu</Text>
      </View>
      <View style={s.content}>
        {meditasiList.map((m, i) => (
          <TouchableOpacity key={i} onPress={() => startSession(i)} style={[s.listItem, { backgroundColor: c.card }]}>
            <View style={[s.listIcon, { backgroundColor: m.color + '20' }]}><Text style={{ fontSize: 28 }}>{m.emoji}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[s.listTitle, { color: c.text }]}>{m.title}</Text>
              <Text style={[s.listDesc, { color: c.subtext }]}>{m.duration}</Text>
            </View>
            <Text style={{ color: m.color, fontSize: 18 }}>▶</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )
}

function Napas({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [phase, setPhase] = useState(-1)
  const [count, setCount] = useState(0)
  const [cycles, setCycles] = useState(0)
  const [technique, setTechnique] = useState<'478' | 'box'>('478')
  const { logActivity } = useActivityStore()
  const tech = techniques[technique]
  const isRunning = phase >= 0
  const phaseColors = ['#3B82F6', '#8B5CF6', '#14B8A6', '#F59E0B']

  useEffect(() => {
    if (phase < 0) return
    setCount(tech.durations[phase])
    const interval = setInterval(() => {
      setCount(c => {
        if (c <= 1) {
          clearInterval(interval)
          const next = (phase + 1) % tech.phases.length
          if (next === 0) setCycles(cy => { const n = cy + 1; if (n === 3) logActivity('napas', `Latihan ${tech.name}`, '~5 mnt'); return n })
          setTimeout(() => setPhase(next), 300)
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [phase])

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#3B82F6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>💨 Latihan Pernapasan</Text>
        <Text style={s.headerSub}>Pilih teknik yang ingin kamu coba</Text>
      </View>
      <View style={s.content}>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <View style={s.techRow}>
            {(Object.keys(techniques) as Array<'478'|'box'>).map(k => (
              <TouchableOpacity key={k} onPress={() => { setTechnique(k); setPhase(-1); setCycles(0) }}
                style={[s.techBtn, { backgroundColor: technique === k ? '#3B82F6' : c.background }]}>
                <Text style={[s.techBtnText, { color: technique === k ? '#fff' : c.subtext }]}>{techniques[k].name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={[s.card, { backgroundColor: c.card, alignItems: 'center', gap: 16 }]}>
          <View style={[s.breathCircle, { backgroundColor: isRunning ? phaseColors[phase] : c.border }]}>
            <Text style={s.breathCount}>{isRunning ? count : '💨'}</Text>
            <Text style={s.breathPhase}>{isRunning ? tech.phases[phase] : 'Siap?'}</Text>
          </View>
          {isRunning && (
            <View style={s.phaseRow}>
              {tech.phases.map((p, i) => (
                <View key={i} style={[s.phasePill, { backgroundColor: phase === i ? '#3B82F6' : c.background }]}>
                  <Text style={[s.phasePillText, { color: phase === i ? '#fff' : c.subtext }]}>{p}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={s.cycleRow}>
            <View style={{ alignItems: 'center' }}>
              <Text style={[s.cycleNum, { color: c.text }]}>{cycles}</Text>
              <Text style={[s.cycleLabel, { color: c.subtext }]}>Siklus</Text>
            </View>
            <TouchableOpacity onPress={() => phase < 0 ? setPhase(0) : setPhase(-1)}
              style={[s.startBtn, { backgroundColor: isRunning ? '#EF4444' : '#3B82F6' }]}>
              <Text style={s.startBtnText}>{isRunning ? 'Berhenti' : 'Mulai'}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={s.techInfo}>
          <Text style={s.techInfoTitle}>Teknik {tech.name}</Text>
          {tech.phases.map((p, i) => (
            <View key={i} style={s.techInfoRow}>
              <View style={s.techInfoNum}><Text style={s.techInfoNumText}>{i+1}</Text></View>
              <Text style={s.techInfoText}>{p} — <Text style={{ fontWeight: '700' }}>{tech.durations[i]} detik</Text></Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

function Challenge({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const { points, completeChallenge, isDoneToday } = useChallengeStore()
  const { userId } = useAuth()
  const localActivity2 = useActivityStore()
  const supaActivity2 = useActivityStoreSupabase(userId)
  const { logActivity, streak } = userId ? supaActivity2 : localActivity2
  const { show: showToast } = useToastStore()
  const today = challenges[new Date().getDay() % challenges.length]

  function complete(i: number) {
    const ok = completeChallenge(i, challenges[i].points)
    if (ok) {
      logActivity('challenge', challenges[i].title, '~5 mnt')
      showToast(`+${challenges[i].points} poin! Challenge selesai 🎯`, 'success')
    }
  }

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#F97316' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>🎯 Daily Challenge</Text>
        <Text style={s.headerSub}>Tugas kecil untuk hari yang lebih baik</Text>
      </View>
      <View style={s.content}>
        <View style={[s.card, { backgroundColor: c.card, flexDirection: 'row', justifyContent: 'space-between' }]}>
          <View>
            <Text style={[s.label, { color: c.subtext }]}>TOTAL POIN</Text>
            <Text style={[s.bigNum, { color: '#F59E0B' }]}>{points} <Text style={[s.bigNumSub, { color: c.subtext }]}>pts</Text></Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[s.label, { color: c.subtext }]}>STREAK</Text>
            <Text style={[s.bigNum, { color: '#F97316' }]}>🔥 {streak}</Text>
          </View>
        </View>
        <View style={s.todayChallenge}>
          <Text style={s.todayBadge}>CHALLENGE HARI INI</Text>
          <View style={s.todayRow}>
            <Text style={{ fontSize: 40 }}>{today.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.todayTitle}>{today.title}</Text>
              <Text style={s.todayDesc}>{today.desc}</Text>
              <Text style={s.todayPoints}>+{today.points} poin</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => complete(new Date().getDay() % challenges.length)}
            style={[s.todayBtn, { backgroundColor: isDoneToday(new Date().getDay() % challenges.length) ? '#10B981' : '#F97316' }]}>
            <Text style={s.todayBtnText}>{isDoneToday(new Date().getDay() % challenges.length) ? '✅ Selesai! Keren banget!' : 'Tandai Selesai'}</Text>
          </TouchableOpacity>
        </View>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>Semua Challenge</Text>
          {challenges.map((ch, i) => (
            <View key={i} style={[s.challengeItem, { backgroundColor: isDoneToday(i) ? '#ECFDF5' : c.background }]}>
              <Text style={{ fontSize: 24 }}>{ch.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[s.challengeTitle, { color: isDoneToday(i) ? '#10B981' : c.text, textDecorationLine: isDoneToday(i) ? 'line-through' : 'none' }]}>{ch.title}</Text>
                <Text style={[s.challengeDesc, { color: c.subtext }]}>{ch.desc}</Text>
              </View>
              <TouchableOpacity onPress={() => complete(i)}
                style={[s.checkBtn, { backgroundColor: isDoneToday(i) ? '#10B981' : c.border }]}>
                <Text style={{ color: isDoneToday(i) ? '#fff' : c.subtext, fontSize: 12 }}>✓</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

export default function AktivitasScreen() {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [view, setView] = useState('main')

  const { userId } = useAuth()
  const localActivity = useActivityStore()
  const supaActivity = useActivityStoreSupabase(userId)
  const { activities, streak, getWeekStats } = userId ? supaActivity : localActivity
  const weekStats = getWeekStats()

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view !== 'main') { setView('main'); return true }
      return false
    })
    return () => handler.remove()
  }, [view])

  if (view === 'jurnal') return <Jurnal onBack={() => setView('main')} />
  if (view === 'meditasi') return <Meditasi onBack={() => setView('main')} />
  if (view === 'napas') return <Napas onBack={() => setView('main')} />
  if (view === 'challenge') return <Challenge onBack={() => setView('main')} />

  return (
    <PageTransition>
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#8B5CF6' }]}>
        <Text style={s.headerTitle}>Aktivitas Self-Care</Text>
        <Text style={s.headerSub}>Pilih aktivitas untuk hari ini 💜</Text>
      </View>
      <View style={s.content}>
        <View style={s.grid}>
          {activityCards.map(a => (
            <TouchableOpacity key={a.id} onPress={() => setView(a.id)}
              style={[s.actCard, { backgroundColor: a.color }]}>
              <Text style={s.actEmoji}>{a.emoji}</Text>
              <Text style={s.actLabel}>{a.label}</Text>
              <Text style={s.actDesc}>{a.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <View style={s.weekHeader}>
            <Text style={[s.cardTitle, { color: c.text }]}>Pencapaian Minggu Ini 🏆</Text>
            <View style={s.streakPill}><Text style={s.streakPillText}>🔥 {streak} hari</Text></View>
          </View>
          <View style={s.statsRow}>
            {[{ e:'📝', l:'Jurnal', n: weekStats.jurnal }, { e:'🧘', l:'Meditasi', n: weekStats.meditasi }, { e:'🎯', l:'Challenge', n: weekStats.challenge }].map(st => (
              <View key={st.l} style={[s.statBox, { backgroundColor: c.background }]}>
                <Text style={{ fontSize: 24 }}>{st.e}</Text>
                <Text style={s.statNum}>{st.n}x</Text>
                <Text style={[s.statLabel, { color: c.subtext }]}>{st.l}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>Riwayat Aktivitas</Text>
          {activities.length === 0
            ? <Text style={[s.empty, { color: c.subtext }]}>Belum ada aktivitas. Yuk mulai! 🌱</Text>
            : activities.slice(0,8).map(r => {
              const icons: Record<string, string> = { jurnal:'📝', meditasi:'🧘', napas:'💨', challenge:'🎯' }
              return (
                <View key={r.id} style={s.histItem}>
                  <View style={s.histIcon}><Text style={{ fontSize: 20 }}>{icons[r.type] || '✨'}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.histLabel, { color: c.text }]}>{r.label}</Text>
                    <Text style={[s.histTime, { color: c.subtext }]}>{new Date(r.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}</Text>
                  </View>
                  <Text style={[s.histDur, { color: c.subtext }]}>{r.duration}</Text>
                </View>
              )
            })
          }
        </View>
      </View>
    </ScrollView>
    </PageTransition>
  )
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24 },
  back: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  label: { fontSize: 11, fontWeight: '600', marginBottom: 6 },
  empty: { textAlign: 'center', paddingVertical: 16, fontSize: 13 },
  tagRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tagBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, alignItems: 'center' },
  tagText: { fontSize: 13, fontWeight: '500' },
  promptBox: { backgroundColor: '#F5F3FF', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#DDD6FE' },
  promptLabel: { color: '#8B5CF6', fontSize: 11, fontWeight: '700', marginBottom: 4 },
  promptText: { color: '#6D28D9', fontSize: 13, fontStyle: 'italic' },
  textarea: { height: 140, fontSize: 14, lineHeight: 22, textAlignVertical: 'top' },
  saveRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  charCount: { fontSize: 12 },
  saveBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 12 },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  journalItem: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  journalIcon: { width: 36, height: 36, backgroundColor: '#F5F3FF', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  journalDate: { fontSize: 11, fontWeight: '500' },
  journalText: { fontSize: 13, marginTop: 2, lineHeight: 18 },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  listIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  listTitle: { fontSize: 15, fontWeight: '700' },
  listDesc: { fontSize: 12, marginTop: 2 },
  timerCircle: { width: 160, height: 160, borderRadius: 80, backgroundColor: '#F0FDFA', alignItems: 'center', justifyContent: 'center', position: 'absolute' },
  pulseOuter: { position: 'absolute', width: 200, height: 200, borderRadius: 100 },
  pulseMiddle: { position: 'absolute', width: 175, height: 175, borderRadius: 88 },
  guideBox: { borderRadius: 16, padding: 14, borderWidth: 1, width: '100%', alignItems: 'center' },
  guideText: { fontSize: 15, fontWeight: '600', textAlign: 'center', lineHeight: 22 },
  ambientNote: { fontSize: 12 },
  timerEmoji: { fontSize: 36 },
  timerText: { fontSize: 28, fontWeight: '700', marginTop: 4 },
  timerSub: { fontSize: 12 },
  progressBar: { width: '100%', height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  timerStatus: { fontSize: 13, textAlign: 'center' },
  playBtn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 20 },
  playBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  techRow: { flexDirection: 'row', gap: 8 },
  techBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  techBtnText: { fontSize: 13, fontWeight: '600' },
  breathCircle: { width: 160, height: 160, borderRadius: 80, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 12, elevation: 4 },
  breathCount: { color: '#fff', fontSize: 40, fontWeight: '700' },
  breathPhase: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  phaseRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center' },
  phasePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  phasePillText: { fontSize: 11, fontWeight: '500' },
  cycleRow: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  cycleNum: { fontSize: 28, fontWeight: '700' },
  cycleLabel: { fontSize: 12 },
  startBtn: { paddingHorizontal: 28, paddingVertical: 12, borderRadius: 16 },
  startBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  techInfo: { backgroundColor: '#EFF6FF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#BFDBFE' },
  techInfoTitle: { fontSize: 13, fontWeight: '700', color: '#1D4ED8', marginBottom: 8 },
  techInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  techInfoNum: { width: 22, height: 22, backgroundColor: '#3B82F6', borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  techInfoNumText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  techInfoText: { fontSize: 13, color: '#1D4ED8' },
  bigNum: { fontSize: 28, fontWeight: '700' },
  bigNumSub: { fontSize: 14 },
  todayChallenge: { backgroundColor: '#FFF7ED', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#FED7AA' },
  todayBadge: { fontSize: 11, fontWeight: '700', color: '#F97316', backgroundColor: '#FDBA74', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20, alignSelf: 'flex-start', marginBottom: 10 },
  todayRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 12 },
  todayTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937' },
  todayDesc: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  todayPoints: { fontSize: 12, color: '#F97316', fontWeight: '600', marginTop: 4 },
  todayBtn: { paddingVertical: 12, borderRadius: 16, alignItems: 'center' },
  todayBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  challengeItem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, marginBottom: 8 },
  challengeTitle: { fontSize: 13, fontWeight: '600' },
  challengeDesc: { fontSize: 11, marginTop: 2 },
  checkBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actCard: { width: '47%', borderRadius: 18, padding: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  actEmoji: { fontSize: 28, marginBottom: 8 },
  actLabel: { color: '#fff', fontWeight: '700', fontSize: 14 },
  actDesc: { color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 2 },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  streakPill: { backgroundColor: '#FFF7ED', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  streakPillText: { color: '#F97316', fontSize: 12, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center', gap: 4 },
  statNum: { fontSize: 20, fontWeight: '700', color: '#14B8A6' },
  statLabel: { fontSize: 11 },
  histItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  histIcon: { width: 40, height: 40, backgroundColor: '#F3F4F6', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  histLabel: { fontSize: 13, fontWeight: '600' },
  histTime: { fontSize: 11, marginTop: 2 },
  histDur: { fontSize: 11 },
  tagPillSmall: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  journalDetailText: { fontSize: 15, lineHeight: 26 },
})
