import { useState, useEffect, useRef } from 'react'
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, KeyboardAvoidingView, Platform, BackHandler } from 'react-native'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/use-auth'
import PageTransition from '@/components/PageTransition'

// --- Direct Message Chat ---
function DirectChat({ friend, onBack }: { friend: any; onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const { userId, userName } = useAuth()
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const scrollRef = useRef<any>(null)

  useEffect(() => {
    if (!userId) return
    supabase.from('direct_messages').select('*')
      .or(`and(sender_id.eq.${userId},receiver_id.eq.${friend.id}),and(sender_id.eq.${friend.id},receiver_id.eq.${userId})`)
      .order('created_at', { ascending: true }).limit(100)
      .then(({ data }) => { if (data) setMessages(data) })

    const channel = supabase.channel(`dm_${[userId, friend.id].sort().join('_')}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, (payload) => {
        const msg = payload.new as any
        if ((msg.sender_id === userId && msg.receiver_id === friend.id) ||
            (msg.sender_id === friend.id && msg.receiver_id === userId)) {
          setMessages(m => [...m, msg])
          setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100)
        }
      }).subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId, friend.id])

  async function send() {
    if (!input.trim() || !userId) return
    const msg = input.trim(); setInput('')
    await supabase.from('direct_messages').insert({ sender_id: userId, receiver_id: friend.id, message: msg })
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100)
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[s.chatHeader, { backgroundColor: '#14B8A6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>←</Text></TouchableOpacity>
        <Text style={s.avatarCircle}>{friend.avatar || '👤'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.chatName}>{friend.username}</Text>
          <Text style={s.chatStatus}>💬 Chat Personal</Text>
        </View>
      </View>
      <ScrollView ref={scrollRef} style={[{ flex: 1, backgroundColor: c.background }]}
        contentContainerStyle={{ padding: 16, gap: 8 }} automaticallyAdjustKeyboardInsets>
        {messages.length === 0 && (
          <Text style={[s.emptyChat, { color: c.subtext }]}>Belum ada pesan. Mulai percakapan! 👋</Text>
        )}
        {messages.map((m, i) => {
          const isMe = m.sender_id === userId
          return (
            <View key={m.id || i} style={[s.msgRow, { justifyContent: isMe ? 'flex-end' : 'flex-start' }]}>
              {!isMe && <Text style={s.msgAvatar}>{friend.avatar || '👤'}</Text>}
              <View style={[s.bubble, isMe ? s.bubbleMe : [s.bubbleFriend, { backgroundColor: c.card }]]}>
                <Text style={[s.bubbleText, { color: isMe ? '#fff' : c.text }]}>{m.message}</Text>
                <Text style={[s.bubbleTime, { color: isMe ? 'rgba(255,255,255,0.6)' : c.subtext }]}>
                  {new Date(m.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
          )
        })}
      </ScrollView>
      <View style={[s.inputRow, { backgroundColor: c.card, borderTopColor: c.border }]}>
        <TextInput value={input} onChangeText={setInput} onSubmitEditing={send}
          placeholder="Ketik pesan..." placeholderTextColor={c.subtext}
          style={[s.input, { backgroundColor: c.background, color: c.text }]} />
        <TouchableOpacity onPress={send} style={s.sendBtn}>
          <Text style={s.sendBtnText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

// --- Main Friends Screen ---
export default function TemanScreen({ onBack }: { onBack?: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const { userId, userName } = useAuth()
  const [view, setView] = useState<'main' | 'cari' | 'chat'>('main')
  const [friends, setFriends] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)
  const [selectedFriend, setSelectedFriend] = useState<any>(null)
  const [myProfile, setMyProfile] = useState<any>(null)
  const [displayName, setDisplayName] = useState('')

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view !== 'main') { setView('main'); return true }
      return false
    })
    return () => handler.remove()
  }, [view])

  useEffect(() => {
    if (!userId) return
    loadProfile()
    loadFriends()
  }, [userId])

  async function loadProfile() {
    const { data } = await supabase.from('user_profiles').select('*').eq('id', userId).single()
    if (data) { setMyProfile(data); setDisplayName(data.username) }
    else {
      const name = userName || `User${Math.random().toString(36).slice(2, 6)}`
      await supabase.from('user_profiles').insert({ id: userId, username: name, avatar: '👤' })
      setDisplayName(name)
    }
  }

  async function loadFriends() {
    const { data } = await supabase.from('friendships').select('*')
      .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
    if (!data) return
    const accepted = data.filter(f => f.status === 'accepted')
    const pending = data.filter(f => f.status === 'pending' && f.friend_id === userId)
    const friendIds = accepted.map(f => f.user_id === userId ? f.friend_id : f.user_id)
    const reqIds = pending.map(f => f.user_id)
    if (friendIds.length > 0) {
      const { data: profiles } = await supabase.from('user_profiles').select('*').in('id', friendIds)
      setFriends(profiles || [])
    }
    if (reqIds.length > 0) {
      const { data: reqProfiles } = await supabase.from('user_profiles').select('*').in('id', reqIds)
      setRequests(reqProfiles || [])
    }
  }

  async function searchUsers() {
    if (!searchQuery.trim()) return
    setSearching(true); setSearched(true)
    const { data } = await supabase.from('user_profiles').select('*')
      .ilike('username', `%${searchQuery.trim()}%`).neq('id', userId).limit(20)
    setSearchResults(data || [])
    setSearching(false)
  }

  async function addFriend(friendId: string) {
    await supabase.from('friendships').insert({ user_id: userId, friend_id: friendId, status: 'pending' })
    setSearchResults(prev => prev.filter(u => u.id !== friendId))
  }

  async function acceptFriend(friendId: string) {
    await supabase.from('friendships').update({ status: 'accepted' })
      .eq('user_id', friendId).eq('friend_id', userId)
    loadFriends()
    setRequests(prev => prev.filter(r => r.id !== friendId))
  }

  async function rejectFriend(friendId: string) {
    await supabase.from('friendships').delete().eq('user_id', friendId).eq('friend_id', userId)
    setRequests(prev => prev.filter(r => r.id !== friendId))
  }

  if (view === 'chat' && selectedFriend) {
    return <DirectChat friend={selectedFriend} onBack={() => { setView('main'); setSelectedFriend(null) }} />
  }

  return (
    <PageTransition>
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header]}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={{ marginBottom: 8 }}>
            <Text style={s.backBtn}>← Kembali</Text>
          </TouchableOpacity>
        )}
        <Text style={s.headerTitle}>🤝 Teman</Text>
        <Text style={s.headerSub}>Chat personal dengan teman kamu</Text>
      </View>

      <View style={s.content}>
        {/* Search */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>🔍 Cari Teman</Text>
          <View style={s.searchRow}>
            <TextInput value={searchQuery} onChangeText={setSearchQuery}
              onSubmitEditing={searchUsers}
              placeholder="Ketik username teman..." placeholderTextColor={c.subtext}
              style={[s.searchInput, { backgroundColor: c.background, color: c.text, borderColor: c.border }]} />
            <TouchableOpacity onPress={searchUsers} style={[s.searchBtn, searching && { opacity: 0.6 }]} disabled={searching}>
              <Text style={s.searchBtnText}>{searching ? '...' : 'Cari'}</Text>
            </TouchableOpacity>
          </View>
          {searched && searchResults.length === 0 && !searching && (
            <Text style={[s.empty, { color: c.subtext }]}>Tidak ada pengguna dengan username "{searchQuery}" 😕</Text>
          )}
          {searchResults.map(u => {
            const alreadyFriend = friends.some(f => f.id === u.id)
            return (
              <View key={u.id} style={[s.userRow, { borderBottomColor: c.border }]}>
                <Text style={s.userAvatar}>{u.avatar || '👤'}</Text>
                <Text style={[s.userName, { color: c.text, flex: 1 }]}>{u.username}</Text>
                {alreadyFriend
                  ? <Text style={[s.addBtnText, { color: c.subtext }]}>✓ Teman</Text>
                  : <TouchableOpacity onPress={() => addFriend(u.id)} style={s.addBtn}>
                      <Text style={s.addBtnText}>+ Tambah</Text>
                    </TouchableOpacity>
                }
              </View>
            )
          })}
        </View>

        {/* Permintaan */}
        {requests.length > 0 && (
          <View style={[s.card, { backgroundColor: c.card }]}>
            <Text style={[s.cardTitle, { color: c.text }]}>🔔 Permintaan Teman</Text>
            {requests.map(r => (
              <View key={r.id} style={[s.userRow, { borderBottomColor: c.border }]}>
                <Text style={s.userAvatar}>{r.avatar || '👤'}</Text>
                <Text style={[s.userName, { color: c.text, flex: 1 }]}>{r.username}</Text>
                <TouchableOpacity onPress={() => acceptFriend(r.id)} style={[s.addBtn, { backgroundColor: '#10B981' }]}>
                  <Text style={s.addBtnText}>✓</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => rejectFriend(r.id)} style={[s.addBtn, { backgroundColor: '#EF4444', marginLeft: 6 }]}>
                  <Text style={s.addBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Daftar Teman */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>💙 Teman Kamu ({friends.length})</Text>
          {friends.length === 0
            ? <Text style={[s.empty, { color: c.subtext }]}>Belum ada teman. Cari dan tambahkan teman dulu! 🌱</Text>
            : friends.map(f => (
              <TouchableOpacity key={f.id} onPress={() => { setSelectedFriend(f); setView('chat') }}
                style={[s.friendRow, { borderBottomColor: c.border }]}>
                <Text style={s.userAvatar}>{f.avatar || '👤'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.userName, { color: c.text }]}>{f.username}</Text>
                  <Text style={[s.userSub, { color: c.subtext }]}>Ketuk untuk chat</Text>
                </View>
                <Text style={[{ color: c.subtext, fontSize: 20 }]}>💬</Text>
              </TouchableOpacity>
            ))
          }
        </View>

        {/* Profile saya */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>👤 Username Kamu</Text>
          <Text style={[s.myUsername, { color: c.tint }]}>{displayName}</Text>
          <Text style={[s.myUsernameSub, { color: c.subtext }]}>Bagikan username ini agar teman bisa mencarimu</Text>
        </View>
      </View>
    </ScrollView>
    </PageTransition>
  )
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#14B8A6', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  searchInput: { flex: 1, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  searchBtn: { backgroundColor: '#14B8A6', paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' },
  searchBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1 },
  friendRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1 },
  userAvatar: { fontSize: 28, width: 40, textAlign: 'center' },
  userName: { fontSize: 14, fontWeight: '600' },
  userSub: { fontSize: 11, marginTop: 2 },
  addBtn: { backgroundColor: '#14B8A6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  empty: { textAlign: 'center', paddingVertical: 16, fontSize: 13 },
  myUsername: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  myUsernameSub: { fontSize: 12 },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 56, paddingBottom: 16 },
  backBtn: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '500', marginBottom: 8 },
  back: { color: 'rgba(255,255,255,0.8)', fontSize: 22, marginRight: 4 },
  avatarCircle: { fontSize: 32, width: 44, height: 44, textAlign: 'center', lineHeight: 44, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 22 },
  chatName: { color: '#fff', fontWeight: '700', fontSize: 15 },
  chatStatus: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  emptyChat: { textAlign: 'center', paddingVertical: 32, fontSize: 14 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  msgAvatar: { fontSize: 20, width: 28, height: 28, textAlign: 'center', lineHeight: 28, backgroundColor: '#E0F7F4', borderRadius: 14 },
  bubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, gap: 2 },
  bubbleMe: { backgroundColor: '#14B8A6', borderBottomRightRadius: 4 },
  bubbleFriend: { borderBottomLeftRadius: 4, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTime: { fontSize: 10, alignSelf: 'flex-end' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderTopWidth: 1 },
  input: { flex: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  sendBtn: { width: 42, height: 42, backgroundColor: '#14B8A6', borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { color: '#fff', fontSize: 16 },
})
