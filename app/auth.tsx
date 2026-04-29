import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'
import { router } from 'expo-router'
import { supabase } from '@/lib/supabase'

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleLogin() {
    if (!email || !password) { setError('Email dan password wajib diisi'); return }
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) { setError(error.message); return }
    router.replace('/(tabs)')
  }

  async function handleRegister() {
    if (!name || !email || !password) { setError('Semua field wajib diisi'); return }
    if (password.length < 6) { setError('Password minimal 6 karakter'); return }
    setLoading(true); setError('')
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { name } }
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    setSuccess('Akun berhasil dibuat! Silakan login.')
    setMode('login')
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.container} contentContainerStyle={s.content}>
        <View style={s.logoWrap}>
          <View style={s.logoCircle}><Text style={s.logoEmoji}>💙</Text></View>
          <Text style={s.logoTitle}>MindCare</Text>
          <Text style={s.logoSub}>Mental Health Companion</Text>
        </View>
        <View style={s.tabRow}>
          <TouchableOpacity onPress={() => { setMode('login'); setError(''); setSuccess('') }}
            style={[s.tabBtn, mode === 'login' && s.tabBtnActive]}>
            <Text style={[s.tabBtnText, mode === 'login' && s.tabBtnTextActive]}>Masuk</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setMode('register'); setError(''); setSuccess('') }}
            style={[s.tabBtn, mode === 'register' && s.tabBtnActive]}>
            <Text style={[s.tabBtnText, mode === 'register' && s.tabBtnTextActive]}>Daftar</Text>
          </TouchableOpacity>
        </View>
        <View style={s.form}>
          {mode === 'register' && (
            <View style={s.inputWrap}>
              <Text style={s.inputLabel}>Nama</Text>
              <TextInput value={name} onChangeText={setName} placeholder="Nama lengkap kamu"
                placeholderTextColor="#9CA3AF" style={s.input} />
            </View>
          )}
          <View style={s.inputWrap}>
            <Text style={s.inputLabel}>Email</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="email@contoh.com"
              placeholderTextColor="#9CA3AF" keyboardType="email-address" autoCapitalize="none" style={s.input} />
          </View>
          <View style={s.inputWrap}>
            <Text style={s.inputLabel}>Password</Text>
            <TextInput value={password} onChangeText={setPassword} placeholder="Minimal 6 karakter"
              placeholderTextColor="#9CA3AF" secureTextEntry style={s.input} />
          </View>
          {error !== '' && <View style={s.errorBox}><Text style={s.errorText}>⚠️ {error}</Text></View>}
          {success !== '' && <View style={s.successBox}><Text style={s.successText}>✅ {success}</Text></View>}
          <TouchableOpacity onPress={mode === 'login' ? handleLogin : handleRegister}
            disabled={loading} style={[s.submitBtn, loading && { opacity: 0.7 }]}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.submitBtnText}>{mode === 'login' ? 'Masuk' : 'Buat Akun'}</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={s.skipBtn}>
            <Text style={s.skipBtnText}>Lewati, lanjut tanpa akun →</Text>
          </TouchableOpacity>

          {/* Demo Account */}
          <View style={s.demoWrap}>
            <Text style={s.demoLabel}>— Atau coba dengan akun demo —</Text>
            <TouchableOpacity onPress={() => { setEmail('demo@mindcare.com'); setPassword('demo123'); setMode('login') }}
              style={s.demoBtn}>
              <Text style={s.demoBtnText}>🎯 Gunakan Akun Demo</Text>
            </TouchableOpacity>
            <Text style={s.demoInfo}>Email: demo@mindcare.com · Password: demo123</Text>
          </View>
        </View>
        <Text style={s.footer}>Data kamu aman dan terlindungi 🔒</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050F1A' },
  content: { padding: 24, paddingTop: 60, paddingBottom: 40 },
  logoWrap: { alignItems: 'center', marginBottom: 36 },
  logoCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#0D2137', alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: '#14B8A6', shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },
  logoEmoji: { fontSize: 44 },
  logoTitle: { color: '#14B8A6', fontSize: 28, fontWeight: '700', letterSpacing: 1 },
  logoSub: { color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 4 },
  tabRow: { flexDirection: 'row', backgroundColor: '#0D2137', borderRadius: 16, padding: 4, marginBottom: 24 },
  tabBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#14B8A6' },
  tabBtnText: { color: 'rgba(255,255,255,0.4)', fontWeight: '600', fontSize: 15 },
  tabBtnTextActive: { color: '#fff' },
  form: { gap: 16 },
  inputWrap: { gap: 6 },
  inputLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600' },
  input: { backgroundColor: '#0D2137', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#fff', borderWidth: 1, borderColor: '#1E3A5F' },
  errorBox: { backgroundColor: '#FEF2F2', borderRadius: 12, padding: 12 },
  errorText: { color: '#DC2626', fontSize: 13 },
  successBox: { backgroundColor: '#ECFDF5', borderRadius: 12, padding: 12 },
  successText: { color: '#065F46', fontSize: 13 },
  submitBtn: { backgroundColor: '#14B8A6', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 4 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  skipBtn: { alignItems: 'center', paddingVertical: 12 },
  skipBtnText: { color: 'rgba(255,255,255,0.4)', fontSize: 13 },
  footer: { color: 'rgba(255,255,255,0.25)', fontSize: 11, textAlign: 'center', marginTop: 24 },
  demoWrap: { alignItems: 'center', gap: 10, marginTop: 8 },
  demoLabel: { color: 'rgba(255,255,255,0.25)', fontSize: 12 },
  demoBtn: { backgroundColor: '#0D2137', borderWidth: 1, borderColor: '#14B8A6', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 14, width: '100%', alignItems: 'center' },
  demoBtnText: { color: '#14B8A6', fontWeight: '700', fontSize: 14 },
  demoInfo: { color: 'rgba(255,255,255,0.25)', fontSize: 11 },
})
