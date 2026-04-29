import { useState, useEffect, useRef } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, BackHandler } from 'react-native'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'
import PageTransition from '@/components/PageTransition'
import ColoringGame from '@/components/ColoringGame'
import SpotDifferenceGame from '@/components/SpotDifferenceGame'

const quotes = [
  { text: 'Kamu lebih kuat dari yang kamu kira, lebih berani dari yang kamu percaya.', author: 'A.A. Milne' },
  { text: 'Setiap hari adalah kesempatan baru untuk menjadi versi terbaik dirimu.', author: 'MindCare' },
  { text: 'Merawat diri sendiri bukan egois, itu kebutuhan.', author: 'Audre Lorde' },
  { text: 'Kemajuan, bukan kesempurnaan, adalah tujuannya.', author: 'Unknown' },
]

const affirmations = [
  { text: 'Aku layak mendapatkan kebahagiaan dan kedamaian', emoji: '💜' },
  { text: 'Aku cukup, aku berharga, aku dicintai', emoji: '✨' },
  { text: 'Setiap langkah kecilku adalah kemajuan yang berarti', emoji: '🌱' },
  { text: 'Aku memiliki kekuatan untuk melewati hari ini', emoji: '💪' },
  { text: 'Aku memilih untuk fokus pada hal-hal positif', emoji: '🌟' },
]

const playlists = [
  {
    emoji: '🌊', name: 'Ocean Waves', desc: 'Suara ombak menenangkan', color: '#3B82F6',
    tracks: [
      { name: 'Ocean Waves & Music', url: 'https://orangefreesounds.com/wp-content/uploads/2025/11/Relaxing-music-with-ocean-sounds.mp3' },
      { name: 'Rain Music', url: 'https://www.orangefreesounds.com/wp-content/uploads/2016/02/Rain-music.mp3' },
    ]
  },
  {
    emoji: '🎹', name: 'Piano Relaxing', desc: 'Melodi piano yang lembut', color: '#8B5CF6',
    tracks: [
      { name: 'Relax Piano', url: 'https://orangefreesounds.com/wp-content/uploads/2022/04/Relax-piano-music.mp3' },
      { name: 'Calm Piano', url: 'https://www.orangefreesounds.com/wp-content/uploads/2021/02/Calm-relaxing-piano-music.mp3' },
    ]
  },
  {
    emoji: '🌙', name: 'Sleep Sounds', desc: 'Bantu tidur lebih nyenyak', color: '#6366F1',
    tracks: [
      { name: 'Meditation Piano', url: 'https://www.orangefreesounds.com/wp-content/uploads/2021/09/Meditation-piano-music.mp3' },
      { name: 'Free Meditation', url: 'https://www.orangefreesounds.com/wp-content/uploads/2020/07/Free-meditation-music.mp3' },
    ]
  },
  {
    emoji: '☕', name: 'Cafe Jazz', desc: 'Vibes kafe yang cozy', color: '#F59E0B',
    tracks: [
      { name: 'Soft Jazz', url: 'https://orangefreesounds.com/wp-content/uploads/2025/10/Electronic-soft-jazz-background-music.mp3' },
      { name: 'Airport Lounge', url: 'https://www.orangefreesounds.com/wp-content/uploads/2018/01/Airport-lounge-music-for-airports.mp3' },
    ]
  },
  {
    emoji: '🌿', name: 'Nature Sounds', desc: 'Suara alam yang menenangkan', color: '#10B981',
    tracks: [
      { name: 'Forest Birds', url: 'https://orangefreesounds.com/wp-content/uploads/2026/02/Relaxing-forest-sounds-with-birds.mp3' },
      { name: 'Rainforest', url: 'https://www.orangefreesounds.com/wp-content/uploads/2016/04/Rainforest-sounds.mp3' },
    ]
  },
  {
    emoji: '🔔', name: 'Meditation', desc: 'Lonceng meditasi Tibet', color: '#EC4899',
    tracks: [
      { name: 'Tibetan Bowl', url: 'https://www.orangefreesounds.com/wp-content/uploads/2021/12/Tibetan-bowl-meditation-music.mp3' },
      { name: 'Meditation Music', url: 'https://www.orangefreesounds.com/wp-content/uploads/2020/07/Free-meditation-music.mp3' },
    ]
  },
]

const articles = [
  { id: 1, cat: 'Anxiety', title: 'Cara Mengatasi Overthinking Sebelum Tidur', time: '5 menit', emoji: '🧠', catColor: '#7C3AED', catBg: '#F5F3FF',
    content: 'Overthinking sebelum tidur adalah masalah umum yang dialami banyak orang. Pikiran yang terus berputar dapat mengganggu kualitas tidur dan kesehatan mental.\n\n**Tips Mengatasi Overthinking:**\n\n1. Tulis semua pikiranmu di jurnal sebelum tidur\n2. Lakukan teknik pernapasan 4-7-8\n3. Batasi screen time 1 jam sebelum tidur\n4. Buat rutinitas tidur yang konsisten\n5. Praktikkan mindfulness selama 5-10 menit\n\nIngat, pikiran hanyalah pikiran — bukan kenyataan. Kamu bisa memilih untuk melepaskannya.' },
  { id: 2, cat: 'Self-Care', title: '10 Kebiasaan Kecil untuk Mental Health yang Lebih Baik', time: '7 menit', emoji: '💚', catColor: '#0F766E', catBg: '#F0FDFA',
    content: 'Kesehatan mental tidak harus dirawat dengan cara yang besar. Kebiasaan kecil sehari-hari bisa membuat perbedaan besar.\n\n**10 Kebiasaan Kecil:**\n\n1. Minum air putih cukup setiap hari\n2. Berjalan kaki 10 menit di luar\n3. Tulis 3 hal yang kamu syukuri\n4. Hubungi satu orang yang kamu sayangi\n5. Tidur dan bangun di waktu yang sama\n6. Kurangi kafein setelah jam 2 siang\n7. Luangkan waktu untuk hobi\n8. Batasi berita negatif\n9. Berlatih napas dalam saat stres\n10. Rayakan pencapaian kecilmu' },
  { id: 3, cat: 'Depression', title: 'Mengenal Tanda-tanda Burnout dan Cara Mengatasinya', time: '6 menit', emoji: '🌿', catColor: '#065F46', catBg: '#ECFDF5',
    content: 'Burnout adalah kondisi kelelahan fisik dan mental akibat stres berkepanjangan. Mengenali tandanya lebih awal sangat penting.\n\n**Tanda-tanda Burnout:**\n\n• Merasa lelah meski sudah cukup tidur\n• Kehilangan motivasi dan semangat\n• Mudah marah atau emosional\n• Sulit berkonsentrasi\n• Menarik diri dari lingkungan sosial\n\n**Cara Mengatasinya:**\n\n1. Istirahat yang cukup dan berkualitas\n2. Tetapkan batasan yang sehat\n3. Bicara dengan orang yang dipercaya\n4. Kurangi beban kerja jika memungkinkan\n5. Cari bantuan profesional jika diperlukan' },
  { id: 4, cat: 'Mindfulness', title: 'Panduan Praktis Mindfulness untuk Pemula', time: '4 menit', emoji: '🧘', catColor: '#1D4ED8', catBg: '#EFF6FF',
    content: 'Mindfulness adalah kemampuan untuk hadir sepenuhnya di momen saat ini tanpa menghakimi.\n\n**Cara Memulai Mindfulness:**\n\n1. Mulai dengan 5 menit sehari\n2. Fokus pada napasmu — tarik dan hembuskan perlahan\n3. Perhatikan sensasi tubuhmu\n4. Saat pikiran mengembara, kembalikan fokus ke napas\n5. Gunakan aplikasi atau panduan audio\n\n**Manfaat Mindfulness:**\n\n• Mengurangi stres dan kecemasan\n• Meningkatkan fokus dan konsentrasi\n• Membantu tidur lebih nyenyak\n• Meningkatkan kesadaran diri\n• Membantu regulasi emosi' },
]

// --- Puzzle Game ---
const puzzleLevels = [
  { label: 'Mudah (3×3)', emoji: '🟢', size: 3 },
  { label: 'Sedang (4×4)', emoji: '🟡', size: 4 },
  { label: 'Sulit (5×5)', emoji: '🔴', size: 5 },
]

function PuzzleGame({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [levelIdx, setLevelIdx] = useState<number | null>(null)
  const [tiles, setTiles] = useState<number[]>([])
  const [moves, setMoves] = useState(0)

  function startLevel(idx: number) {
    const size = puzzleLevels[idx].size
    const total = size * size
    let arr = Array.from({ length: total }, (_, i) => (i + 1) % total)
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]]
    }
    setTiles(arr); setMoves(0); setLevelIdx(idx)
  }

  function move(i: number) {
    if (levelIdx === null) return
    const size = puzzleLevels[levelIdx].size
    const empty = tiles.indexOf(0)
    const row = (a: number) => Math.floor(a / size), col = (a: number) => a % size
    if (Math.abs(row(i) - row(empty)) + Math.abs(col(i) - col(empty)) !== 1) return
    const next = [...tiles];
    [next[i], next[empty]] = [next[empty], next[i]]
    setTiles(next); setMoves(m => m + 1)
  }

  const size = levelIdx !== null ? puzzleLevels[levelIdx].size : 3
  const won = levelIdx !== null && tiles.every((t, i) => t === (i + 1) % (size * size))

  if (levelIdx === null) return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#14B8A6' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>🧩 Puzzle Slider</Text>
        <Text style={s.headerSub}>Pilih tingkat kesulitan</Text>
      </View>
      <View style={s.content}>
        {puzzleLevels.map((l, i) => (
          <TouchableOpacity key={i} onPress={() => startLevel(i)} style={[s.card, { backgroundColor: c.card, flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
            <View style={[s.gameIconBig, { backgroundColor: '#F0FDFA' }]}><Text style={{ fontSize: 32 }}>{l.emoji}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[s.listTitle, { color: c.text }]}>{l.label}</Text>
              <Text style={[s.listDesc, { color: c.subtext }]}>{size * size - 1} keping puzzle</Text>
            </View>
            <Text style={[s.arrow, { color: c.subtext }]}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )

  const tileSize = size === 3 ? 88 : size === 4 ? 72 : 58

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#14B8A6' }]}>
        <TouchableOpacity onPress={() => setLevelIdx(null)}><Text style={s.back}>← Pilih Level</Text></TouchableOpacity>
        <Text style={s.headerTitle}>🧩 {puzzleLevels[levelIdx].label}</Text>
      </View>
      <View style={s.content}>
        <View style={[s.card, { backgroundColor: c.card, alignItems: 'center', gap: 16 }]}>
          {won && <View style={s.wonBanner}><Text style={s.wonText}>🎉 Selesai dalam {moves} langkah!</Text></View>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: tileSize * size + (size - 1) * 6, gap: 6 }}>
            {tiles.map((t, i) => (
              <TouchableOpacity key={i} onPress={() => move(i)}
                style={[{ width: tileSize, height: tileSize, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
                  t === 0 ? { backgroundColor: c.border } : { backgroundColor: '#14B8A6' }]}>
                {t !== 0 && <Text style={{ color: '#fff', fontSize: size === 5 ? 18 : 22, fontWeight: '700' }}>{t}</Text>}
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[s.movesText, { color: c.text }]}>Langkah: {moves}</Text>
          <TouchableOpacity onPress={() => startLevel(levelIdx)} style={s.replayBtn}>
            <Text style={s.replayBtnText}>Acak Ulang</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

// --- Memory Game ---
const memoryThemes = [
  { label: 'Alam', emoji: '🌿', cards: ['🌸','🌈','⭐','🦋','🌙','🍀','🌺','🌻','🍃','🌴'] },
  { label: 'Makanan', emoji: '🍕', cards: ['🍕','🍦','🍓','🍩','🥑','🍜','🍣','🧁','🥝','🍇'] },
  { label: 'Hewan', emoji: '🐶', cards: ['🐶','🐱','🐸','🦊','🐼','🦁','🐨','🦄','🐯','🦋'] },
]

function MemoryGame({ onBack }: { onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [themeIdx, setThemeIdx] = useState<number | null>(null)
  const [cards, setCards] = useState<{ id: number; emoji: string; flipped: boolean; matched: boolean }[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)

  function startGame(tIdx: number) {
    const emojis = memoryThemes[tIdx].cards.slice(0, 8)
    const init = [...emojis, ...emojis]
      .map((e, i) => ({ id: i, emoji: e, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5)
    setCards(init); setMoves(0); setSelected([]); setThemeIdx(tIdx)
  }

  function flip(id: number) {
    if (locked || selected.length === 2) return
    const card = cards.find(c => c.id === id)
    if (!card || card.flipped || card.matched) return
    const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c)
    const newSel = [...selected, id]
    setCards(newCards); setSelected(newSel)
    if (newSel.length === 2) {
      setMoves(m => m + 1); setLocked(true)
      const [a, b] = newSel.map(sid => newCards.find(c => c.id === sid)!)
      if (a.emoji === b.emoji) {
        setTimeout(() => { setCards(c => c.map(x => newSel.includes(x.id) ? { ...x, matched: true } : x)); setSelected([]); setLocked(false) }, 500)
      } else {
        setTimeout(() => { setCards(c => c.map(x => newSel.includes(x.id) ? { ...x, flipped: false } : x)); setSelected([]); setLocked(false) }, 900)
      }
    }
  }

  const won = cards.length > 0 && cards.every(c => c.matched)

  if (themeIdx === null) return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#EC4899' }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={s.headerTitle}>🃏 Memory Match</Text>
        <Text style={s.headerSub}>Pilih tema kartu</Text>
      </View>
      <View style={[s.content, { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }]}>
        {memoryThemes.map((t, i) => (
          <TouchableOpacity key={i} onPress={() => startGame(i)}
            style={[s.card, { backgroundColor: c.card, width: '47%', alignItems: 'center', gap: 8 }]}>
            <Text style={{ fontSize: 40 }}>{t.emoji}</Text>
            <Text style={[s.listTitle, { color: c.text }]}>{t.label}</Text>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {t.cards.slice(0, 4).map((e, j) => <Text key={j} style={{ fontSize: 18 }}>{e}</Text>)}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )

  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: '#EC4899' }]}>
        <TouchableOpacity onPress={() => setThemeIdx(null)}><Text style={s.back}>← Pilih Tema</Text></TouchableOpacity>
        <Text style={s.headerTitle}>🃏 {memoryThemes[themeIdx].label}</Text>
      </View>
      <View style={s.content}>
        <View style={[s.card, { backgroundColor: c.card, alignItems: 'center', gap: 12 }]}>
          {won && <View style={s.wonBanner}><Text style={s.wonText}>🎉 Selesai dalam {moves} langkah!</Text></View>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {cards.map(card => (
              <TouchableOpacity key={card.id} onPress={() => flip(card.id)}
                style={[s.memCard, { backgroundColor: card.flipped || card.matched ? '#FDF2F8' : '#EC4899', opacity: card.matched ? 0.4 : 1 }]}>
                <Text style={{ fontSize: 28 }}>{card.flipped || card.matched ? card.emoji : ''}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[s.movesText, { color: c.text }]}>Langkah: {moves}</Text>
          <TouchableOpacity onPress={() => startGame(themeIdx)} style={[s.replayBtn, { backgroundColor: '#EC4899' }]}>
            <Text style={s.replayBtnText}>Main Lagi</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

// --- Article Detail ---
function ArticleDetail({ article, onBack }: { article: typeof articles[0]; onBack: () => void }) {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  return (
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={[s.header, { backgroundColor: article.catColor }]}>
        <TouchableOpacity onPress={onBack}><Text style={s.back}>← Kembali</Text></TouchableOpacity>
        <Text style={{ fontSize: 48, marginBottom: 8 }}>{article.emoji}</Text>
        <View style={[s.articleCatPill, { backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start' }]}>
          <Text style={[s.articleCat, { color: '#fff' }]}>{article.cat}</Text>
        </View>
        <Text style={[s.headerTitle, { marginTop: 8, fontSize: 18, lineHeight: 26 }]}>{article.title}</Text>
        <Text style={[s.headerSub, { marginTop: 4 }]}>⏱ {article.time} baca</Text>
      </View>
      <View style={s.content}>
        <View style={[s.card, { backgroundColor: c.card }]}>
          {article.content.split('\n').map((line, i) => (
            <Text key={i} style={[s.articleBody, { color: line.startsWith('**') ? c.text : c.subtext, fontWeight: line.startsWith('**') ? '700' : '400' }]}>
              {line.replace(/\*\*/g, '')}
            </Text>
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

// --- Main Booster Screen ---
export default function BoosterScreen() {
  const scheme = useColorScheme(); const c = Colors[scheme ?? 'light']
  const [qIdx] = useState(Math.floor(Math.random() * quotes.length))
  const [liked, setLiked] = useState(false)
  const [playing, setPlaying] = useState<number | null>(null)
  const [trackIdx, setTrackIdx] = useState(0)
  const [saved, setSaved] = useState<number[]>([])
  const [game, setGame] = useState<string | null>(null)
  const [article, setArticle] = useState<typeof articles[0] | null>(null)
  const soundRef = useRef<any>(null)

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (article) { setArticle(null); return true }
      if (game) { setGame(null); return true }
      return false
    })
    return () => handler.remove()
  }, [game, article])

  useEffect(() => {
    return () => { soundRef.current?.unloadAsync() }
  }, [])

  async function togglePlay(i: number) {
    try {
      const { Audio } = await import('expo-av')
      if (playing === i) {
        await soundRef.current?.stopAsync()
        await soundRef.current?.unloadAsync()
        soundRef.current = null
        setPlaying(null)
        return
      }
      if (soundRef.current) {
        await soundRef.current.stopAsync()
        await soundRef.current.unloadAsync()
        soundRef.current = null
      }
      const track = playlists[i].tracks[0]
      const { sound } = await Audio.Sound.createAsync(
        { uri: track.url },
        { shouldPlay: true, isLooping: true, volume: 0.7 }
      )
      soundRef.current = sound
      setPlaying(i)
      setTrackIdx(0)
    } catch {
      setPlaying(playing === i ? null : i)
    }
  }

  if (game === 'puzzle') return <PuzzleGame onBack={() => setGame(null)} />
  if (game === 'memory') return <MemoryGame onBack={() => setGame(null)} />
  if (game === 'coloring') return <ColoringGame onBack={() => setGame(null)} />
  if (game === 'spot') return <SpotDifferenceGame onBack={() => setGame(null)} />
  if (article) return <ArticleDetail article={article} onBack={() => setArticle(null)} />

  return (
    <PageTransition>
    <ScrollView style={[s.container, { backgroundColor: c.background }]}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Mood Booster ✨</Text>
        <Text style={s.headerSub}>Semangat! Hari ini pasti lebih baik 🌟</Text>
      </View>
      <View style={s.content}>
        {/* Quote */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <View style={s.quoteTop}>
            <View style={s.quoteBadge}><Text style={s.quoteBadgeText}>💬 QUOTE HARI INI</Text></View>
            <TouchableOpacity onPress={() => setLiked(l => !l)} style={[s.likeBtn, { backgroundColor: liked ? '#FEF2F2' : c.background }]}>
              <Text style={{ fontSize: 16 }}>{liked ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>
          <Text style={[s.quoteText, { color: c.text }]}>"{quotes[qIdx].text}"</Text>
          <Text style={[s.quoteAuthor, { color: c.subtext }]}>— {quotes[qIdx].author}</Text>
        </View>

        {/* Affirmations */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>🌟 Affirmasi Harian</Text>
          {affirmations.slice(0, 3).map((a, i) => (
            <View key={i} style={s.affirmRow}>
              <Text style={{ fontSize: 20 }}>{a.emoji}</Text>
              <Text style={[s.affirmText, { color: '#6D28D9' }]}>{a.text}</Text>
              <TouchableOpacity onPress={() => setSaved(sv => sv.includes(i) ? sv.filter(x => x !== i) : [...sv, i])}>
                <Text style={{ fontSize: 16 }}>{saved.includes(i) ? '🔖' : '📌'}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Playlist */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>🎵 Playlist Relaksasi</Text>
          <View style={s.playlistGrid}>
            {playlists.map((p, i) => (
              <TouchableOpacity key={i} onPress={() => togglePlay(i)}
                style={[s.playlistCard, { backgroundColor: p.color }]}>
                <Text style={s.playlistEmoji}>{p.emoji}</Text>
                <Text style={s.playlistName}>{p.name}</Text>
                <Text style={s.playlistDesc}>{p.desc}</Text>
                <View style={s.playlistPlayBtn}>
                  <Text style={{ color: '#fff', fontSize: 12 }}>{playing === i ? '⏸' : '▶'}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
          {playing !== null && (
            <View style={[s.nowPlaying, { backgroundColor: c.background }]}>
              <Text style={{ fontSize: 24 }}>{playlists[playing].emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[s.nowPlayingName, { color: c.text }]}>{playlists[playing].name}</Text>
                <Text style={[s.nowPlayingDesc, { color: c.subtext }]}>{playlists[playing].tracks[trackIdx].name}</Text>
              </View>
              <TouchableOpacity onPress={() => togglePlay(playing)} style={[s.stopBtn, { backgroundColor: playlists[playing].color }]}>
                <Text style={{ color: '#fff', fontSize: 14 }}>⏸</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Mini Games */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>🎮 Mini Games Anti-Stres</Text>
          <View style={s.gamesGrid}>
            {[
              { emoji: '🧩', name: 'Puzzle Slider', desc: 'Susun angka berurutan', color: '#14B8A6', action: 'puzzle' },
              { emoji: '🃏', name: 'Memory Match', desc: 'Temukan pasangan kartu', color: '#EC4899', action: 'memory' },
              { emoji: '🎨', name: 'Coloring', desc: 'Mewarnai gambar', color: '#F97316', action: 'coloring' },
              { emoji: '🔍', name: 'Spot Difference', desc: 'Temukan perbedaan', color: '#8B5CF6', action: 'spot' },
            ].map((g, i) => (
              <TouchableOpacity key={i} onPress={() => g.action ? setGame(g.action) : null}
                style={[s.gameCard, { backgroundColor: g.color }]}>
                <Text style={s.gameEmoji}>{g.emoji}</Text>
                <Text style={s.gameName}>{g.name}</Text>
                <Text style={s.gameDesc}>{g.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Articles */}
        <View style={[s.card, { backgroundColor: c.card }]}>
          <Text style={[s.cardTitle, { color: c.text }]}>📚 Konten Edukasi</Text>
          {articles.map((a, i) => (
            <TouchableOpacity key={i} onPress={() => setArticle(a)} style={s.articleItem}>
              <View style={[s.articleIcon, { backgroundColor: c.background }]}>
                <Text style={{ fontSize: 24 }}>{a.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={[s.articleCatPill, { backgroundColor: a.catBg }]}>
                  <Text style={[s.articleCat, { color: a.catColor }]}>{a.cat}</Text>
                </View>
                <Text style={[s.articleTitle, { color: c.text }]}>{a.title}</Text>
                <Text style={[s.articleTime, { color: c.subtext }]}>⏱ {a.time} baca</Text>
              </View>
              <Text style={[s.arrow, { color: c.subtext }]}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
    </PageTransition>
  )
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#F97316', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 24 },
  back: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  quoteTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  quoteBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  quoteBadgeText: { color: '#D97706', fontSize: 11, fontWeight: '600' },
  likeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  quoteText: { fontSize: 15, fontStyle: 'italic', lineHeight: 24, fontWeight: '500' },
  quoteAuthor: { fontSize: 12, marginTop: 10 },
  affirmRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F5F3FF', borderRadius: 14, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#DDD6FE' },
  affirmText: { flex: 1, fontSize: 13, fontWeight: '500' },
  playlistGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  playlistCard: { width: '47%', borderRadius: 16, padding: 14, position: 'relative' },
  playlistEmoji: { fontSize: 28, marginBottom: 6 },
  playlistName: { color: '#fff', fontWeight: '700', fontSize: 13 },
  playlistDesc: { color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 2 },
  playlistPlayBtn: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  nowPlaying: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, padding: 12, marginTop: 10 },
  nowPlayingName: { fontSize: 13, fontWeight: '700' },
  nowPlayingDesc: { fontSize: 11, marginTop: 2 },
  stopBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  gamesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gameCard: { width: '47%', borderRadius: 16, padding: 14, alignItems: 'center' },
  gameEmoji: { fontSize: 32, marginBottom: 6 },
  gameName: { color: '#fff', fontWeight: '700', fontSize: 13 },
  gameDesc: { color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 2, textAlign: 'center' },
  articleItem: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', alignItems: 'center' },
  articleIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  articleCatPill: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20, marginBottom: 4 },
  articleCat: { fontSize: 11, fontWeight: '500' },
  articleTitle: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  articleTime: { fontSize: 11, marginTop: 4 },
  articleBody: { fontSize: 14, lineHeight: 24, marginBottom: 4 },
  arrow: { fontSize: 22 },
  listTitle: { fontSize: 15, fontWeight: '700' },
  listDesc: { fontSize: 12, marginTop: 2 },
  gameIconBig: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  wonBanner: { backgroundColor: '#ECFDF5', borderRadius: 12, padding: 10, width: '100%', alignItems: 'center' },
  wonText: { color: '#065F46', fontWeight: '700', fontSize: 14 },
  movesText: { fontSize: 14, fontWeight: '600' },
  replayBtn: { backgroundColor: '#14B8A6', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 16 },
  replayBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  memCard: { width: 72, height: 72, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
})
