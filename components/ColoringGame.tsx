import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'

const palette = ['#EF4444','#F97316','#F59E0B','#84CC16','#14B8A6','#3B82F6','#8B5CF6','#EC4899','#FFFFFF','#6B7280','#1F2937','#FDE68A']

const pictures = [
  {
    name: 'Bunga Matahari 🌻',
    cells: [
      { id: 0, shape: 'circle', size: 60, top: 10, left: 90, defaultColor: '#F59E0B', label: 'Tengah' },
      { id: 1, shape: 'petal', size: 40, top: 0, left: 110, defaultColor: '#F97316', label: 'Kelopak 1' },
      { id: 2, shape: 'petal', size: 40, top: 30, left: 150, defaultColor: '#F97316', label: 'Kelopak 2' },
      { id: 3, shape: 'petal', size: 40, top: 70, left: 150, defaultColor: '#F97316', label: 'Kelopak 3' },
      { id: 4, shape: 'petal', size: 40, top: 100, left: 110, defaultColor: '#F97316', label: 'Kelopak 4' },
      { id: 5, shape: 'petal', size: 40, top: 100, left: 60, defaultColor: '#F97316', label: 'Kelopak 5' },
      { id: 6, shape: 'petal', size: 40, top: 70, left: 20, defaultColor: '#F97316', label: 'Kelopak 6' },
      { id: 7, shape: 'petal', size: 40, top: 30, left: 20, defaultColor: '#F97316', label: 'Kelopak 7' },
      { id: 8, shape: 'petal', size: 40, top: 0, left: 60, defaultColor: '#F97316', label: 'Kelopak 8' },
      { id: 9, shape: 'rect', size: 80, top: 140, left: 105, defaultColor: '#84CC16', label: 'Batang' },
    ]
  },
  {
    name: 'Kupu-kupu 🦋',
    cells: [
      { id: 0, shape: 'circle', size: 30, top: 60, left: 115, defaultColor: '#1F2937', label: 'Badan' },
      { id: 1, shape: 'wing', size: 70, top: 20, left: 40, defaultColor: '#8B5CF6', label: 'Sayap Kiri Atas' },
      { id: 2, shape: 'wing', size: 70, top: 20, left: 130, defaultColor: '#8B5CF6', label: 'Sayap Kanan Atas' },
      { id: 3, shape: 'wing', size: 50, top: 80, left: 55, defaultColor: '#EC4899', label: 'Sayap Kiri Bawah' },
      { id: 4, shape: 'wing', size: 50, top: 80, left: 135, defaultColor: '#EC4899', label: 'Sayap Kanan Bawah' },
    ]
  },
  {
    name: 'Rumah 🏠',
    cells: [
      { id: 0, shape: 'triangle', size: 120, top: 0, left: 60, defaultColor: '#EF4444', label: 'Atap' },
      { id: 1, shape: 'rect', size: 100, top: 80, left: 70, defaultColor: '#F59E0B', label: 'Dinding' },
      { id: 2, shape: 'rect', size: 30, top: 120, left: 110, defaultColor: '#1F2937', label: 'Pintu' },
      { id: 3, shape: 'circle', size: 25, top: 95, left: 90, defaultColor: '#3B82F6', label: 'Jendela Kiri' },
      { id: 4, shape: 'circle', size: 25, top: 95, left: 135, defaultColor: '#3B82F6', label: 'Jendela Kanan' },
      { id: 5, shape: 'rect', size: 200, top: 180, left: 0, defaultColor: '#84CC16', label: 'Tanah' },
    ]
  },
]

export default function ColoringGame({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [picIdx, setPicIdx] = useState<number | null>(null)
  const [colors, setColors] = useState<Record<number, string>>({})
  const [selectedColor, setSelectedColor] = useState('#EF4444')

  function startPic(idx: number) {
    setPicIdx(idx)
    const defaults: Record<number, string> = {}
    pictures[idx].cells.forEach(cell => { defaults[cell.id] = cell.defaultColor })
    setColors(defaults)
  }

  function paint(id: number) {
    setColors(prev => ({ ...prev, [id]: selectedColor }))
  }

  function reset() {
    if (picIdx === null) return
    const defaults: Record<number, string> = {}
    pictures[picIdx].cells.forEach(cell => { defaults[cell.id] = '#E5E7EB' })
    setColors(defaults)
  }

  if (picIdx === null) return (
    <ScrollView style={[st.container, { backgroundColor: c.background }]}>
      <View style={[st.header, { backgroundColor: '#F97316' }]}>
        <TouchableOpacity onPress={onBack}><Text style={st.back}>← Kembali</Text></TouchableOpacity>
        <Text style={st.headerTitle}>🎨 Coloring Book</Text>
        <Text style={st.headerSub}>Pilih gambar untuk diwarnai</Text>
      </View>
      <View style={st.content}>
        {pictures.map((p, i) => (
          <TouchableOpacity key={i} onPress={() => startPic(i)}
            style={[st.card, { backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
            <View style={[st.picIcon, { backgroundColor: p.name.includes('Bunga') ? '#FEF3C7' : p.name.includes('Kupu') ? '#F5F3FF' : '#FEE2E2' }]}>
              <Text style={st.picIconEmoji}>{p.name.includes('Bunga') ? '🌻' : p.name.includes('Kupu') ? '🦋' : '🏠'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[st.picName, { color: c.text }]}>{p.name}</Text>
              <Text style={[st.picDesc, { color: c.subtext }]}>{p.cells.length} bagian untuk diwarnai</Text>
            </View>
            <Text style={[{ color: c.subtext, fontSize: 22 }]}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )

  const pic = pictures[picIdx]

  return (
    <ScrollView style={[st.container, { backgroundColor: c.background }]}>
      <View style={[st.header, { backgroundColor: '#F97316' }]}>
        <TouchableOpacity onPress={() => setPicIdx(null)}><Text style={st.back}>← Pilih Gambar</Text></TouchableOpacity>
        <Text style={st.headerTitle}>🎨 {pic.name}</Text>
      </View>
      <View style={st.content}>
        {/* Canvas */}
        <View style={[st.card, { backgroundColor: c.card, alignItems: 'center' }]}>
          <View style={st.canvas}>
            {pic.cells.map(cell => (
              <TouchableOpacity key={cell.id} onPress={() => paint(cell.id)}
                style={[st.cell, {
                  backgroundColor: colors[cell.id] || cell.defaultColor,
                  width: cell.shape === 'rect' && cell.id === 9 ? 20 : cell.shape === 'rect' && cell.id === 5 ? cell.size * 2 : cell.size,
                  height: cell.shape === 'rect' ? (cell.id === 9 ? 80 : cell.id === 5 ? 20 : cell.size) : cell.size,
                  borderRadius: cell.shape === 'circle' ? cell.size / 2 : cell.shape === 'petal' ? cell.size / 2 : cell.shape === 'wing' ? cell.size / 3 : 8,
                  position: 'absolute',
                  top: cell.top,
                  left: cell.left,
                }]} />
            ))}
          </View>
          <View style={st.cellLabels}>
            {pic.cells.map(cell => (
              <TouchableOpacity key={cell.id} onPress={() => paint(cell.id)}
                style={[st.labelBtn, { backgroundColor: colors[cell.id] || cell.defaultColor }]}>
                <Text style={st.labelText}>{cell.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Palette */}
        <View style={[st.card, { backgroundColor: c.card }]}>
          <Text style={[st.sectionTitle, { color: c.text }]}>🎨 Pilih Warna</Text>
          <View style={st.palette}>
            {palette.map(color => (
              <TouchableOpacity key={color} onPress={() => setSelectedColor(color)}
                style={[st.colorBtn, { backgroundColor: color, borderWidth: selectedColor === color ? 3 : 1, borderColor: selectedColor === color ? '#1F2937' : '#E5E7EB' }]} />
            ))}
          </View>
          <View style={st.selectedRow}>
            <View style={[st.selectedPreview, { backgroundColor: selectedColor }]} />
            <Text style={[st.selectedLabel, { color: c.text }]}>Warna dipilih — ketuk bagian gambar untuk mewarnai</Text>
          </View>
        </View>

        <TouchableOpacity onPress={reset} style={st.resetBtn}>
          <Text style={st.resetBtnText}>🔄 Reset Warna</Text>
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
  picIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  picIconEmoji: { fontSize: 30 },
  picName: { fontSize: 15, fontWeight: '700' },
  picDesc: { fontSize: 12, marginTop: 2 },
  canvas: { width: 240, height: 220, position: 'relative', marginBottom: 16 },
  cell: { position: 'absolute' },
  cellLabels: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  labelBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  labelText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 12 },
  palette: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  colorBtn: { width: 40, height: 40, borderRadius: 20 },
  selectedRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selectedPreview: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#E5E7EB' },
  selectedLabel: { fontSize: 12, flex: 1 },
  resetBtn: { backgroundColor: '#F3F4F6', paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginBottom: 24 },
  resetBtnText: { fontSize: 14, fontWeight: '600', color: '#374151' },
})
