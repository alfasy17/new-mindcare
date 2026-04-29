import { useState, useEffect } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Switch, Alert, Linking, Share, Modal, Platform, TextInput } from 'react-native'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useThemeStore } from '@/store/useThemeStore'
import { Colors } from '@/constants/theme'
import { useActivityStore, useMoodStore } from '@/store/useStore'
import { useActivityStoreSupabase, useMoodStoreSupabase } from '@/store/useSupabaseStore'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase'

const avatars = ['👩', '👨', '🧑', '👩‍💻', '👨‍💻', '🧑‍🎨', '👩‍🎤', '🦊', '🐼', '🌸']

export default function AkunScreen() {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const { override, setOverride } = useThemeStore()
  const isDark = scheme === 'dark'
  const [avatar, setAvatar] = useState('👩')
  const [notif, setNotif] = useState(true)
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)

  const { userId, userName } = useAuth()
  const [name, setName] = useState(userName)

  useEffect(() => { setName(userName) }, [userName])

  const localActivity = useActivityStore()
  const supaActivity = useActivityStoreSupabase(userId)
  const { streak, activities } = userId ? supaActivity : localActivity

  const localMood = useMoodStore()
  const supaMood = useMoodStoreSupabase(userId)
  const { entries } = userId ? supaMood : localMood

  const [modal, setModal] = useState<{ title: string; message: string; actions?: { label: string; onPress?: () => void; danger?: boolean }[] } | null>(null)
  const [reportModal, setReportModal] = useState(false)
  const [reportCategory, setReportCategory] = useState('Bug')
  const [reportMessage, setReportMessage] = useState('')
  const [reportSending, setReportSending] = useState(false)

  function showModal(title: string, message: string, actions?: { label: string; onPress?: () => void; danger?: boolean }[]) {
    if (Platform.OS !== 'web') {
      Alert.alert(title, message, actions?.map(a => ({ text: a.label, onPress: a.onPress, style: a.danger ? 'destructive' : 'default' })))
    } else {
      setModal({ title, message, actions })
    }
  }

  async function handleLogout() {
    showModal('Keluar', 'Yakin ingin keluar dari akun?', [
      { label: 'Batal' },
      { label: 'Keluar', danger: true, onPress: async () => { await supabase.auth.signOut() } }
    ])
  }

  function handleDarkMode() {
    showModal('Mode Gelap', 'Mode gelap mengikuti pengaturan sistem HP kamu secara otomatis.')
  }

  function handlePrivasi() {
    showModal('Privasi & Keamanan', 'Data kamu disimpan secara aman di Supabase dengan enkripsi. Kami tidak menjual atau membagikan data pribadimu kepada pihak ketiga.')
  }

  function handleBantuan() {
    showModal('Bantuan & FAQ',
      '• Bagaimana cara reset password?\n  → Hubungi support di bawah\n\n• Data saya hilang?\n  → Pastikan kamu login dengan akun yang sama\n\n• Butuh bantuan lain?\n  → Email: tiramisucake011@gmail.com',
      [
        { label: 'Tutup' },
        { label: 'Email Support', onPress: () => Linking.openURL('mailto:tiramisucake011@gmail.com') }
      ]
    )
  }

  function handleRating() {
    showModal('Beri Rating', 'Terima kasih sudah menggunakan MindCare! Rating kamu sangat berarti untuk kami.', [
      { label: 'Nanti' },
      { label: 'Beri Rating ⭐', onPress: () => Linking.openURL('https://play.google.com/store') }
    ])
  }

  async function handleShare() {
    if (Platform.OS === 'web') {
      showModal('Bagikan MindCare', 'Salin link ini dan bagikan ke teman:\nhttps://mindcare.app')
      return
    }
    try {
      await Share.share({ message: 'Coba MindCare — aplikasi kesehatan mental! 💙', title: 'MindCare App' })
    } catch {}
  }

  async function handleSendReport() {
    if (!reportMessage.trim()) return
    setReportSending(true)
    try {
      // Simpan ke Supabase
      await supabase.from('reports').insert({
        user_id: userId || null,
        category: reportCategory,
        message: reportMessage.trim(),
      })

      // Kirim email via EmailJS
      const emailjs = await import('@emailjs/browser')
      emailjs.init('EksDSPeJFtYlwrYAO')
      await emailjs.send(
        'service_nzjhgup',
        'template_7fmk6yr',
        {
          name: userName || 'Pengguna Anonim',
          category: reportCategory,
          message: reportMessage.trim(),
          time: new Date().toLocaleString('id-ID'),
          email: 'tiramisucake011@gmail.com',
        },
        'EksDSPeJFtYlwrYAO'
      )
    } catch (e) {
      console.error('Report error:', e)
    }
    setReportSending(false)
    setReportModal(false)
    setReportMessage('')
    showModal('Laporan Terkirim ✅', 'Terima kasih! Laporan kamu sudah diterima dan akan ditinjau oleh admin.')
  }

  const menuActions: Record<string, () => void> = {
    'Mode Gelap': handleDarkMode,
    'Privasi & Keamanan': handlePrivasi,
    'Bantuan & FAQ': handleBantuan,
    'Laporkan ke Admin': () => setReportModal(true),
    'Beri Rating Aplikasi': handleRating,
    'Bagikan Aplikasi': handleShare,
  }

  const stats = [
    { emoji: '🔥', label: 'Streak', value: `${streak} hari` },
    { emoji: '📝', label: 'Aktivitas', value: `${activities.length}x` },
    { emoji: '📊', label: 'Check-in', value: `${entries.length}x` },
  ]

  const menuItems = [
    { emoji: '🔔', label: 'Notifikasi Harian', hasSwitch: true },
    { emoji: isDark ? '☀️' : '🌙', label: 'Mode Gelap', hasSwitch: true, value: isDark, onToggle: () => setOverride(isDark ? 'light' : 'dark') },
    { emoji: '🔒', label: 'Privasi & Keamanan', hasSwitch: false },
    { emoji: '❓', label: 'Bantuan & FAQ', hasSwitch: false },
    { emoji: '🚨', label: 'Laporkan ke Admin', hasSwitch: false },
    { emoji: '⭐', label: 'Beri Rating Aplikasi', hasSwitch: false },
    { emoji: '📤', label: 'Bagikan Aplikasi', hasSwitch: false },
  ]

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.profileSection}>
          <TouchableOpacity onPress={() => setShowAvatarPicker(v => !v)} style={s.avatarBtn}>
            <Text style={s.avatarText}>{avatar}</Text>
            <View style={s.editBadge}><Text style={s.editBadgeText}>✏️</Text></View>
          </TouchableOpacity>
          <Text style={s.profileName}>{name}</Text>
          <Text style={s.profileSub}>Member MindCare</Text>
        </View>
      </View>

      {/* Avatar Picker */}
      {showAvatarPicker && (
        <View style={[s.avatarPicker, { backgroundColor: c.card }]}>
          <Text style={[s.avatarPickerTitle, { color: c.text }]}>Pilih Avatar</Text>
          <View style={s.avatarGrid}>
            {avatars.map((av, i) => (
              <TouchableOpacity key={i} onPress={() => { setAvatar(av); setShowAvatarPicker(false) }}
                style={[s.avatarOption, { backgroundColor: avatar === av ? '#14B8A6' + '20' : c.background, borderColor: avatar === av ? '#14B8A6' : 'transparent', borderWidth: 2 }]}>
                <Text style={{ fontSize: 28 }}>{av}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <View style={s.content}>
        {/* Stats */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>Statistik Kamu</Text>
          <View style={s.statsRow}>
            {stats.map((st, i) => (
              <View key={i} style={[s.statBox, { backgroundColor: c.background }]}>
                <Text style={{ fontSize: 24 }}>{st.emoji}</Text>
                <Text style={[s.statValue, { color: c.text }]}>{st.value}</Text>
                <Text style={[s.statLabel, { color: c.subtext }]}>{st.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Streak Week */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>🔥 Streak Minggu Ini</Text>
          <View style={s.weekRow}>
            {['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map((d, i) => (
              <View key={d} style={s.dayCol}>
                <View style={[s.dayCircle, { backgroundColor: i < 5 ? '#14B8A6' : c.border }]}>
                  <Text style={[s.dayCheck, { color: i < 5 ? '#fff' : c.subtext }]}>{i < 5 ? '✓' : '·'}</Text>
                </View>
                <Text style={[s.dayLabel, { color: c.subtext }]}>{d}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Menu */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>Pengaturan</Text>
          {menuItems.map((item, i) => (
            <TouchableOpacity key={i} onPress={() => !item.hasSwitch && menuActions[item.label]?.()}
              style={[s.menuItem, { borderBottomColor: c.border }]}>
              <Text style={{ fontSize: 20 }}>{item.emoji}</Text>
              <Text style={[s.menuLabel, { color: c.text }]}>{item.label}</Text>
              {item.hasSwitch
                ? <Switch
                    value={item.onToggle ? item.value : notif}
                    onValueChange={item.onToggle ?? setNotif}
                    trackColor={{ true: '#14B8A6' }}
                  />
                : <Text style={[s.menuArrow, { color: c.subtext }]}>›</Text>
              }
            </TouchableOpacity>
          ))}
        </View>

        {/* Crisis */}
        <View style={s.crisisBox}>
          <Text style={s.crisisTitle}>⚠️ Butuh bantuan segera?</Text>
          <Text style={s.crisisText}>Hotline crisis: <Text style={{ fontWeight: '700' }}>119 ext 8</Text> (24/7)</Text>
        </View>

        <TouchableOpacity onPress={() => Linking.openURL('mailto:tiramisucake011@gmail.com')} style={s.contactAdminBtn}>
          <Text style={s.contactAdminText}>📧 Hubungi Admin</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleLogout} style={s.logoutBtn}>
          <Text style={s.logoutBtnText}>🚪 Keluar dari Akun</Text>
        </TouchableOpacity>

        <Text style={[s.version, { color: c.subtext }]}>MindCare v1.0.0 · Made with 💜</Text>
      </View>

      {/* Report Modal */}
      {reportModal && (
        <Modal transparent animationType="fade" visible onRequestClose={() => setReportModal(false)}>
          <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setReportModal(false)}>
            <TouchableOpacity activeOpacity={1} style={[s.modalBox, { backgroundColor: c.card }]}>
              <Text style={[s.modalTitle, { color: c.text }]}>🚨 Laporkan ke Admin</Text>
              <Text style={[s.modalMessage, { color: c.subtext }]}>Ceritakan masalah atau saran kamu kepada admin MindCare.</Text>

              <Text style={[s.reportLabel, { color: c.subtext }]}>Kategori</Text>
              <View style={s.categoryRow}>
                {['Bug', 'Saran', 'Konten', 'Lainnya'].map(cat => (
                  <TouchableOpacity key={cat} onPress={() => setReportCategory(cat)}
                    style={[s.categoryBtn, { backgroundColor: reportCategory === cat ? '#14B8A6' : c.background }]}>
                    <Text style={[s.categoryBtnText, { color: reportCategory === cat ? '#fff' : c.subtext }]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[s.reportLabel, { color: c.subtext }]}>Pesan</Text>
              <TextInput
                value={reportMessage}
                onChangeText={setReportMessage}
                placeholder="Tulis laporan atau saran kamu di sini..."
                placeholderTextColor={c.subtext}
                multiline
                style={[s.reportInput, { backgroundColor: c.background, color: c.text, borderColor: c.border }]}
              />

              <View style={s.modalActions}>
                <TouchableOpacity onPress={() => setReportModal(false)} style={[s.modalBtn, { backgroundColor: c.background }]}>
                  <Text style={[s.modalBtnText, { color: c.subtext }]}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSendReport} disabled={!reportMessage.trim() || reportSending}
                  style={[s.modalBtn, { backgroundColor: reportMessage.trim() ? '#14B8A6' : c.border }]}>
                  <Text style={[s.modalBtnText, { color: '#fff' }]}>{reportSending ? 'Mengirim...' : 'Kirim Laporan'}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}

      {/* Custom Modal */}
      {modal && (
        <Modal transparent animationType="fade" visible onRequestClose={() => setModal(null)}>
          <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setModal(null)}>
            <TouchableOpacity activeOpacity={1} style={[s.modalBox, { backgroundColor: c.card }]}>
              <Text style={[s.modalTitle, { color: c.text }]}>{modal.title}</Text>
              <Text style={[s.modalMessage, { color: c.subtext }]}>{modal.message}</Text>
              <View style={s.modalActions}>
                {modal.actions ? modal.actions.map((a, i) => (
                  <TouchableOpacity key={i} onPress={() => { setModal(null); a.onPress?.() }}
                    style={[s.modalBtn, { backgroundColor: a.danger ? '#FEF2F2' : c.background }]}>
                    <Text style={[s.modalBtnText, { color: a.danger ? '#DC2626' : c.tint }]}>{a.label}</Text>
                  </TouchableOpacity>
                )) : (
                  <TouchableOpacity onPress={() => setModal(null)} style={[s.modalBtn, { backgroundColor: c.background }]}>
                    <Text style={[s.modalBtnText, { color: c.tint }]}>Mengerti</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#14B8A6', paddingTop: 56, paddingBottom: 32, alignItems: 'center' },
  profileSection: { alignItems: 'center', gap: 8 },
  avatarBtn: { position: 'relative' },
  avatarText: { fontSize: 64, width: 90, height: 90, textAlign: 'center', lineHeight: 90, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 45 },
  editBadge: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, backgroundColor: '#fff', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  editBadgeText: { fontSize: 14 },
  profileName: { color: '#fff', fontSize: 20, fontWeight: '700' },
  profileSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  avatarPicker: { margin: 16, borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  avatarPickerTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avatarOption: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statBox: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 18, fontWeight: '700' },
  statLabel: { fontSize: 11 },
  weekRow: { flexDirection: 'row', gap: 4 },
  dayCol: { flex: 1, alignItems: 'center', gap: 4 },
  dayCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dayCheck: { fontSize: 14, fontWeight: '700' },
  dayLabel: { fontSize: 10 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1 },
  menuLabel: { flex: 1, fontSize: 14 },
  menuArrow: { fontSize: 20 },
  crisisBox: { backgroundColor: '#FEF2F2', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#FECACA' },
  crisisTitle: { fontSize: 14, fontWeight: '700', color: '#DC2626', marginBottom: 4 },
  crisisText: { fontSize: 13, color: '#EF4444' },
  version: { textAlign: 'center', fontSize: 12, paddingBottom: 24 },
  logoutBtn: { backgroundColor: '#FEF2F2', paddingVertical: 14, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA', marginBottom: 8 },
  logoutBtnText: { color: '#DC2626', fontWeight: '700', fontSize: 14 },
  contactAdminBtn: { backgroundColor: '#F0FDFA', paddingVertical: 14, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#99F6E4', marginBottom: 8 },
  contactAdminText: { color: '#0D9488', fontWeight: '700', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalBox: { borderRadius: 20, padding: 24, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  modalTitle: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  modalMessage: { fontSize: 14, lineHeight: 22, marginBottom: 20 },
  modalActions: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  modalBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  modalBtnText: { fontSize: 14, fontWeight: '600' },
  reportLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  categoryRow: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  categoryBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  categoryBtnText: { fontSize: 13, fontWeight: '500' },
  reportInput: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, minHeight: 100, textAlignVertical: 'top', marginBottom: 16 },
})
