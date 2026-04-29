import { useState, useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, KeyboardAvoidingView, Platform, BackHandler } from 'react-native'
import { useForumStore, useToastStore } from '@/store/useStore'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'
import PageTransition from '@/components/PageTransition'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/use-auth'
import TemanScreen from './teman'

const psikolog = [
  { name: 'Dr. Amelia Putri', spec: 'Anxiety & Depression', rating: 4.9, reviews: 128, status: 'online', price: 'Rp 150.000/sesi', avatar: '👩‍⚕️', exp: '8 tahun' },
  { name: 'Dr. Budi Santoso', spec: 'Trauma & PTSD', rating: 4.8, reviews: 95, status: 'online', price: 'Rp 175.000/sesi', avatar: '👨‍⚕️', exp: '12 tahun' },
  { name: 'Dr. Citra Dewi', spec: 'Relationship & Family', rating: 4.7, reviews: 74, status: 'busy', price: 'Rp 130.000/sesi', avatar: '👩‍⚕️', exp: '6 tahun' },
]

const aiReplies = [
  'Aku mendengarmu. Itu pasti tidak mudah. Mau cerita lebih lanjut? 💙',
  'Terima kasih sudah berbagi. Perasaanmu valid dan penting. 🌿',
  'Kamu sudah melakukan hal yang berani dengan berbicara. Aku bangga padamu! ✨',
  'Coba tarik napas dalam dulu. Kamu tidak sendirian dalam ini. 🤗',
  'Itu terdengar berat. Sudah berapa lama kamu merasakan ini? 💜',
  'Ingat, meminta bantuan adalah tanda kekuatan, bukan kelemahan. 🌟',
]

const rooms = [
  { emoji: '💜', name: 'Anxiety Support Group', online: 8, desc: 'Ruang aman untuk berbagi tentang kecemasan', color: '#8B5CF6' },
  { emoji: '🌊', name: 'Mindfulness Circle', online: 5, desc: 'Praktik mindfulness bersama', color: '#06B6D4' },
  { emoji: '🌱', name: 'Depression Support', online: 12, desc: 'Saling mendukung dalam perjalanan pemulihan', color: '#10B981' },
  { emoji: '☀️', name: 'General Wellness', online: 20, desc: 'Obrolan umum seputar kesehatan mental', color: '#F59E0B' },
]

const tagColors: Record<string, { bg: string; text: string }> = {
  Anxiety: { bg: '#F5F3FF', text: '#7C3AED' },
  'Self-Care': { bg: '#F0FDFA', text: '#0F766E' },
  Keluarga: { bg: '#FDF2F8', text: '#BE185D' },
  Edukasi: { bg: '#EFF6FF', text: '#1D4ED8' },
  Umum: { bg: '#F9FAFB', text: '#374151' },
}

function PsikologList({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#3B82F6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>👨‍⚕️ Psikolog Online</Text>
        <Text style={s.headerSub}>Konsultasi dengan profesional terpercaya</Text>
      </View>
      <View style={s.content}>
        <View style={s.infoBanner}>
          <Text style={s.infoBannerText}>🛡️ Semua psikolog telah terverifikasi dan berlisensi resmi</Text>
        </View>
        {psikolog.map((p, i) => (
          <View key={i} style={[s.card, { backgroundColor: c.card }]}>
            <View style={s.psikRow}>
              <View style={s.psikAvatarWrap}>
                <Text style={s.psikAvatar}>{p.avatar}</Text>
                <View style={[s.statusDot, { backgroundColor: p.status === 'online' ? '#10B981' : '#F59E0B' }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.psikName, { color: c.text }]}>{p.name}</Text>
                <Text style={s.psikSpec}>{p.spec}</Text>
                <View style={s.psikMeta}>
                  <Text style={s.psikRating}>⭐ {p.rating} ({p.reviews})</Text>
                  <Text style={[s.psikExp, { color: c.subtext }]}>🕐 {p.exp}</Text>
                </View>
                <Text style={s.psikPrice}>{p.price}</Text>
              </View>
            </View>
            <View style={s.psikBtns}>
              <TouchableOpacity style={[s.psikBtnOutline, { borderColor: '#3B82F6' }]}>
                <Text style={s.psikBtnOutlineText}>Lihat Profil</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.psikBtnFill, { backgroundColor: p.status === 'online' ? '#3B82F6' : '#6366F1' }]}>
                <Text style={s.psikBtnFillText}>{p.status === 'online' ? 'Chat Sekarang' : 'Buat Janji'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

function AIChat({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [messages, setMessages] = useState([{ from: 'ai', text: 'Halo! Aku MindBot 🤖 Aku di sini untuk mendengarkan dan mendukungmu. Bagaimana perasaanmu hari ini?' }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<ScrollView>(null)
  const quickReplies = ['Aku merasa cemas', 'Aku butuh motivasi', 'Aku tidak bisa tidur', 'Aku merasa kesepian']

  useEffect(() => { setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100) }, [messages, typing])

  async function send(msg?: string) {
    const text = msg || input
    if (!text.trim()) return
    const newMessages = [...messages, { from: 'user', text }]
    setMessages(newMessages)
    setInput('')
    setTyping(true)

    // Build history for Gemini (exclude first AI greeting)
    const history = newMessages.slice(1).map(m => ({
      role: m.from === 'user' ? 'user' as const : 'model' as const,
      text: m.text
    }))

    try {
      const { sendMessageToGemini } = await import('@/lib/gemini')
      const reply = await sendMessageToGemini(text, history.slice(0, -1))
      setTyping(false)
      setMessages(m => [...m, { from: 'ai', text: reply }])
    } catch {
      setTyping(false)
      setMessages(m => [...m, { from: 'ai', text: 'Maaf, ada gangguan. Coba lagi ya 💙' }])
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
      <View style={[s.chatHeader, { backgroundColor: '#14B8A6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>←</Text></TouchableOpacity>
        <Text style={s.chatBotEmoji}>🤖</Text>
        <View>
          <Text style={s.chatBotName}>MindBot AI</Text>
          <Text style={s.chatBotStatus}>Powered by Gemini · 24/7</Text>
        </View>
      </View>
      <ScrollView ref={scrollRef} style={[s.chatMessages, { backgroundColor: c.background }]} contentContainerStyle={{ padding: 16, gap: 10 }} automaticallyAdjustKeyboardInsets={true}>
        {messages.map((m, i) => (
          <View key={i} style={[s.msgRow, { justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start' }]}>
            {m.from === 'ai' && <Text style={s.botAvatar}>🤖</Text>}
            <View style={[s.bubble, m.from === 'user' ? s.bubbleUser : [s.bubbleAI, { backgroundColor: c.card }]]}>
              <Text style={[s.bubbleText, { color: m.from === 'user' ? '#fff' : c.text }]}>{m.text}</Text>
            </View>
          </View>
        ))}
        {typing && (
          <View style={[s.msgRow, { justifyContent: 'flex-start' }]}>
            <Text style={s.botAvatar}>🤖</Text>
            <View style={[s.bubble, s.bubbleAI, { backgroundColor: c.card }]}>
              <Text style={{ color: c.subtext }}>MindBot sedang mengetik...</Text>
            </View>
          </View>
        )}
      </ScrollView>
      {messages.length <= 2 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[s.quickReplies, { backgroundColor: c.background }]} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
          {quickReplies.map((q, i) => (
            <TouchableOpacity key={i} onPress={() => send(q)} style={[s.quickBtn, { backgroundColor: c.card, borderColor: c.border }]}>
              <Text style={[s.quickBtnText, { color: c.text }]}>{q}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
      <View style={[s.chatInput, { backgroundColor: c.card, borderTopColor: c.border }]}>
        <TextInput value={input} onChangeText={setInput} onSubmitEditing={() => send()} placeholder="Ketik pesanmu..." placeholderTextColor={c.subtext}
          style={[s.chatInputField, { backgroundColor: c.background, color: c.text }]} />
        <TouchableOpacity onPress={() => send()} style={s.sendBtn}>
          <Text style={s.sendBtnText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

function Forum({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const { threads, addThread, likeThread } = useForumStore()
  const { show: showToast } = useToastStore()
  const [showNew, setShowNew] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newTag, setNewTag] = useState('Anxiety')
  const [search, setSearch] = useState('')
  const filtered = threads.filter(t => t.title.toLowerCase().includes(search.toLowerCase()))

  function handlePost() {
    if (!newTitle.trim()) return
    addThread(newTitle, newTag); setNewTitle(''); setShowNew(false)
    showToast('Thread berhasil dibuat! 💬', 'success')
  }

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#8B5CF6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>💬 Forum Komunitas</Text>
        <Text style={s.headerSub}>Berbagi dan saling mendukung</Text>
      </View>
      <View style={s.content}>
        <View style={[s.searchBox, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={{ color: c.subtext }}>🔍</Text>
          <TextInput value={search} onChangeText={setSearch} placeholder="Cari thread..." placeholderTextColor={c.subtext}
            style={[s.searchInput, { color: c.text }]} />
        </View>
        <TouchableOpacity onPress={() => setShowNew(true)} style={s.newThreadBtn}>
          <Text style={s.newThreadBtnText}>+ Buat Thread Baru</Text>
        </TouchableOpacity>
        {showNew && (
          <View style={[s.card, { backgroundColor: c.card }]}>
            <Text style={[s.cardTitle, { color: c.text }]}>Thread Baru</Text>
            <TextInput value={newTitle} onChangeText={setNewTitle} placeholder="Judul thread kamu..." placeholderTextColor={c.subtext}
              style={[s.threadInput, { backgroundColor: c.background, color: c.text, borderColor: c.border }]} />
            <View style={s.tagRow}>
              {['Anxiety','Self-Care','Keluarga','Edukasi','Umum'].map(t => (
                <TouchableOpacity key={t} onPress={() => setNewTag(t)}
                  style={[s.tagBtn, { backgroundColor: newTag === t ? '#8B5CF6' : c.background }]}>
                  <Text style={[s.tagBtnText, { color: newTag === t ? '#fff' : c.subtext }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={s.formBtns}>
              <TouchableOpacity onPress={() => setShowNew(false)} style={[s.cancelBtn, { borderColor: c.border }]}>
                <Text style={[s.cancelBtnText, { color: c.subtext }]}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handlePost} style={s.postBtn}>
                <Text style={s.postBtnText}>Posting</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {filtered.map(t => {
          const tc = tagColors[t.tag] || tagColors['Umum']
          return (
            <View key={t.id} style={[s.card, { backgroundColor: c.card }]}>
              <View style={s.threadTags}>
                <View style={[s.tagPill, { backgroundColor: tc.bg }]}><Text style={[s.tagPillText, { color: tc.text }]}>{t.tag}</Text></View>
                {t.hot && <View style={s.hotPill}><Text style={s.hotPillText}>🔥 Hot</Text></View>}
              </View>
              <Text style={[s.threadTitle, { color: c.text }]}>{t.title}</Text>
              <View style={s.threadMeta}>
                <Text style={[s.threadMetaText, { color: c.subtext }]}>💬 {t.replies} · {t.time}</Text>
                <TouchableOpacity onPress={() => likeThread(t.id)}>
                  <Text style={[s.threadMetaText, { color: c.subtext }]}>❤️ {t.likes}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )
        })}
      </View>
    </ScrollView>
  )
}

function RealTimeChat({ roomId, roomName, roomColor, roomEmoji, onBack }: {
  roomId: string; roomName: string; roomColor: string; roomEmoji: string; onBack: () => void
}) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [username] = useState(() => {
    const hewan = ['Kucing', 'Kelinci', 'Panda', 'Koala', 'Rubah', 'Beruang', 'Rusa', 'Hamster', 'Pinguin', 'Lumba', 'Kuda', 'Singa', 'Harimau', 'Gajah', 'Jerapah']
    const warna = ['Merah', 'Biru', 'Hijau', 'Ungu', 'Oranye', 'Kuning', 'Pink', 'Tosca', 'Coklat', 'Abu']
    const h = hewan[Math.floor(Math.random() * hewan.length)]
    const w = warna[Math.floor(Math.random() * warna.length)]
    return `${h}${w}`
  })
  const scrollRef = useRef<any>(null)
  const { userId } = useAuth()

  useEffect(() => {
    // Load existing messages
    supabase.from('peer_messages').select('*').eq('room_id', roomId)
      .order('created_at', { ascending: true }).limit(50)
      .then(({ data }) => { if (data) setMessages(data) })

    // Subscribe realtime
    const channel = supabase.channel(`room_${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'peer_messages',
        filter: `room_id=eq.${roomId}`
      }, (payload) => {
        setMessages(m => [...m, payload.new])
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [roomId])

  async function send() {
    if (!input.trim()) return
    const msg = input.trim()
    setInput('')
    await supabase.from('peer_messages').insert({
      room_id: roomId,
      user_id: userId || null,
      username,
      message: msg,
    })
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100)
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[s.chatHeader, { backgroundColor: roomColor }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>←</Text></TouchableOpacity>
        <Text style={{ fontSize: 24 }}>{roomEmoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.chatBotName}>{roomName}</Text>
          <Text style={s.chatBotStatus}>🟢 Real-time · Anonim</Text>
        </View>
      </View>
      <ScrollView ref={scrollRef} style={[{ flex: 1 }, { backgroundColor: c.background }]}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        automaticallyAdjustKeyboardInsets>
        <View style={{ backgroundColor: roomColor + '20', borderRadius: 12, padding: 10, marginBottom: 8 }}>
          <Text style={{ color: roomColor, fontSize: 12, textAlign: 'center' }}>
            Kamu bergabung sebagai {username} 💜
          </Text>
        </View>
        {messages.map((m, i) => {
          const isMe = m.username === username
          return (
            <View key={m.id || i} style={[s.msgRow, { justifyContent: isMe ? 'flex-end' : 'flex-start' }]}>
              {!isMe && (
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: roomColor + '30', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                  <Text style={{ fontSize: 12 }}>👤</Text>
                </View>
              )}
              <View style={{ maxWidth: '75%' }}>
                {!isMe && <Text style={{ fontSize: 10, color: c.subtext, marginBottom: 2 }}>{m.username}</Text>}
                <View style={[s.bubble, isMe ? s.bubbleUser : [s.bubbleAI, { backgroundColor: c.card }]]}>
                  <Text style={[s.bubbleText, { color: isMe ? '#fff' : c.text }]}>{m.message}</Text>
                </View>
              </View>
            </View>
          )
        })}
      </ScrollView>
      <View style={[s.chatInput, { backgroundColor: c.card, borderTopColor: c.border }]}>
        <TextInput value={input} onChangeText={setInput} onSubmitEditing={send}
          placeholder="Ketik pesan..." placeholderTextColor={c.subtext}
          style={[s.chatInputField, { backgroundColor: c.background, color: c.text }]} />
        <TouchableOpacity onPress={send} style={[s.sendBtn, { backgroundColor: roomColor }]}>
          <Text style={s.sendBtnText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

function PeerSupport({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [chatRoom, setChatRoom] = useState<number | null>(null)

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (chatRoom !== null) { setChatRoom(null); return true }
      onBack(); return true
    })
    return () => handler.remove()
  }, [chatRoom])

  if (chatRoom !== null) {
    const r = rooms[chatRoom]
    return (
      <RealTimeChat
        roomId={r.name.toLowerCase().replace(/\s+/g, '_')}
        roomName={r.name}
        roomColor={r.color}
        roomEmoji={r.emoji}
        onBack={() => setChatRoom(null)}
      />
    )
  }

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#8B5CF6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>👥 Peer Support Chat</Text>
        <Text style={s.headerSub}>Chat real-time dengan sesama 💜</Text>
      </View>
      <View style={s.content}>
        <View style={s.infoBanner}>
          <Text style={s.infoBannerText}>🛡️ Semua percakapan anonim & real-time. Identitasmu terlindungi.</Text>
        </View>
        <Text style={[{ fontSize: 14, fontWeight: '700', color: c.text, marginBottom: 8 }]}>Ruang Chat Aktif</Text>
        {rooms.map((r, i) => (
          <View key={i} style={[s.card, { backgroundColor: c.card, marginBottom: 8 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <Text style={{ fontSize: 28 }}>{r.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[{ fontWeight: '700', fontSize: 14, color: c.text }]}>{r.name}</Text>
                <Text style={[{ fontSize: 12, color: c.subtext, marginTop: 2 }]}>{r.desc}</Text>
                <Text style={{ fontSize: 12, color: '#10B981', fontWeight: '500', marginTop: 2 }}>🟢 Real-time</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setChatRoom(i)}
              style={[{ backgroundColor: r.color, paddingVertical: 10, borderRadius: 14, alignItems: 'center' }]}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Gabung Chat</Text>
            </TouchableOpacity>
          </View>
        ))}
        <View style={s.crisisBox}>
          <Text style={s.crisisTitle}>⚠️ Dalam keadaan darurat?</Text>
          <Text style={s.crisisText}>Hotline crisis: <Text style={{ fontWeight: '700' }}>119 ext 8</Text> (24/7)</Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default function DukunganScreen() {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [view, setView] = useState('main')

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view !== 'main') { setView('main'); return true }
      return false
    })
    return () => handler.remove()
  }, [view])

  if (view === 'psikolog') return <PsikologList onBack={() => setView('main')} />
  if (view === 'ai') return <AIChat onBack={() => setView('main')} />
  if (view === 'forum') return <Forum onBack={() => setView('main')} />
  if (view === 'peer') return <PeerSupport onBack={() => setView('main')} />
  if (view === 'teman') return <TemanScreen onBack={() => setView('main')} />

  const cards = [
    { icon: '📞', title: 'Chat Psikolog Online', desc: '3 psikolog tersedia sekarang', sub: '⭐ Rating 4.8+', color: '#3B82F6', action: 'psikolog' },
    { icon: '🤖', title: 'AI Chatbot Pendukung', desc: 'Tersedia 24/7 untuk kamu', sub: '🤖 Respon instan', color: '#14B8A6', action: 'ai' },
    { icon: '👥', title: 'Forum Komunitas', desc: 'Diskusi & berbagi pengalaman', sub: '💬 Thread baru hari ini', color: '#8B5CF6', action: 'forum' },
    { icon: '💬', title: 'Peer Support Chat', desc: 'Ngobrol dengan sesama', sub: '👥 45 orang online', color: '#EC4899', action: 'peer' },
    { icon: '🤝', title: 'Teman & Chat Personal', desc: 'Chat 1-on-1 dengan teman', sub: '💙 Real-time', color: '#10B981', action: 'teman' },
  ]

  return (
    <PageTransition>
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#3B82F6' }]}>
        <Text style={s.headerTitle}>Dukungan</Text>
        <Text style={s.headerSub}>Kamu tidak sendirian 💙</Text>
      </View>
      <View style={s.content}>
        {cards.map((card, i) => (
          <TouchableOpacity key={i} onPress={() => setView(card.action)} style={[s.card, { backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
            <View style={[s.cardIcon, { backgroundColor: card.color }]}>
              <Text style={{ fontSize: 24 }}>{card.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.cardTitle, { color: c.text, marginBottom: 2 }]}>{card.title}</Text>
              <Text style={[s.cardDesc, { color: c.subtext }]}>{card.desc}</Text>
              <Text style={s.cardSub}>{card.sub}</Text>
            </View>
            <Text style={[s.arrow, { color: c.border }]}>›</Text>
          </TouchableOpacity>
        ))}
        <View style={s.crisisBox}>
          <Text style={s.crisisTitle}>⚠️ Butuh bantuan segera?</Text>
          <Text style={s.crisisText}>Hotline crisis: <Text style={{ fontWeight: '700' }}>119 ext 8</Text> (24/7)</Text>
        </View>
      </View>
    </ScrollView>
    </PageTransition>
  )
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24 },
  back: { color: 'rgba(255,255,255,0.7)', fontSize: 16, marginBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardDesc: { fontSize: 12, marginTop: 2 },
  cardSub: { fontSize: 12, color: '#14B8A6', fontWeight: '500', marginTop: 4 },
  cardIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  arrow: { fontSize: 22 },
  infoBanner: { backgroundColor: '#EFF6FF', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#BFDBFE' },
  infoBannerText: { color: '#1D4ED8', fontSize: 12 },
  psikRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  psikAvatarWrap: { position: 'relative' },
  psikAvatar: { fontSize: 40, width: 52, height: 52, textAlign: 'center', lineHeight: 52, backgroundColor: '#EFF6FF', borderRadius: 14 },
  statusDot: { position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#fff' },
  psikName: { fontSize: 15, fontWeight: '700' },
  psikSpec: { fontSize: 12, color: '#3B82F6', fontWeight: '500', marginTop: 2 },
  psikMeta: { flexDirection: 'row', gap: 12, marginTop: 4 },
  psikRating: { fontSize: 12, color: '#6B7280' },
  psikExp: { fontSize: 12 },
  psikPrice: { fontSize: 12, color: '#14B8A6', fontWeight: '600', marginTop: 4 },
  psikBtns: { flexDirection: 'row', gap: 8 },
  psikBtnOutline: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  psikBtnOutlineText: { color: '#3B82F6', fontSize: 13, fontWeight: '600' },
  psikBtnFill: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  psikBtnFillText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 56, paddingBottom: 16 },
  chatBotEmoji: { fontSize: 32, width: 44, height: 44, textAlign: 'center', lineHeight: 44, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 22 },
  chatBotName: { color: '#fff', fontWeight: '700', fontSize: 15 },
  chatBotStatus: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  chatMessages: { flex: 1 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  botAvatar: { fontSize: 20, width: 28, height: 28, textAlign: 'center', lineHeight: 28, backgroundColor: '#CCFBF1', borderRadius: 14 },
  bubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  bubbleUser: { backgroundColor: '#14B8A6', borderBottomRightRadius: 4 },
  bubbleAI: { borderBottomLeftRadius: 4, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  quickReplies: { maxHeight: 44, paddingVertical: 6 },
  quickBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  quickBtnText: { fontSize: 12 },
  chatInput: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderTopWidth: 1 },
  chatInputField: { flex: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  sendBtn: { width: 42, height: 42, backgroundColor: '#14B8A6', borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { color: '#fff', fontSize: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1 },
  searchInput: { flex: 1, fontSize: 14 },
  newThreadBtn: { backgroundColor: '#8B5CF6', paddingVertical: 12, borderRadius: 16, alignItems: 'center' },
  newThreadBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  threadInput: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, borderWidth: 1, marginBottom: 10 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  tagBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  tagBtnText: { fontSize: 12, fontWeight: '500' },
  formBtns: { flexDirection: 'row', gap: 8 },
  cancelBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  cancelBtnText: { fontSize: 13 },
  postBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: '#8B5CF6' },
  postBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  threadTags: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  tagPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  tagPillText: { fontSize: 11, fontWeight: '500' },
  hotPill: { backgroundColor: '#FEF2F2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  hotPillText: { fontSize: 11, color: '#EF4444', fontWeight: '500' },
  threadTitle: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
  threadMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  threadMetaText: { fontSize: 12 },
  crisisBox: { backgroundColor: '#FEF2F2', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#FECACA', marginBottom: 24 },
  crisisTitle: { fontSize: 14, fontWeight: '700', color: '#DC2626', marginBottom: 4 },
  crisisText: { fontSize: 13, color: '#EF4444' },
})
