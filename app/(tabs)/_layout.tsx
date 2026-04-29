import { useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, useWindowDimensions } from 'react-native'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { Colors } from '@/constants/theme'
import MonitorScreen from './index'
import AktivitasScreen from './aktivitas'
import DukunganScreen from './dukungan'
import BoosterScreen from './booster'
import AkunScreen from './akun'

// Hide scrollbar globally
;(ScrollView as any).defaultProps = {
  ...(ScrollView as any).defaultProps,
  showsVerticalScrollIndicator: false,
  showsHorizontalScrollIndicator: false,
}
const tabs = [
  { key: 'monitor', label: 'Monitor', emoji: '📊' },
  { key: 'aktivitas', label: 'Aktivitas', emoji: '🧘' },
  { key: 'dukungan', label: 'Dukungan', emoji: '💙' },
  { key: 'booster', label: 'Booster', emoji: '✨' },
  { key: 'akun', label: 'Akun', emoji: '👤' },
]

const screens = [
  <MonitorScreen key="monitor" />,
  <AktivitasScreen key="aktivitas" />,
  <DukunganScreen key="dukungan" />,
  <BoosterScreen key="booster" />,
  <AkunScreen key="akun" />,
]

export default function TabLayout() {
  const scheme = useColorScheme()
  const c = Colors[scheme ?? 'light']
  const [activeTab, setActiveTab] = useState(0)
  const scrollRef = useRef<ScrollView>(null)
  const { width, height } = useWindowDimensions()
  const isTablet = width >= 768
  const isDesktop = width >= 1024

  function goTo(idx: number) {
    setActiveTab(idx)
    if (Platform.OS === 'web') return
    scrollRef.current?.scrollTo({ x: idx * width, animated: true })
  }

  const tabBar = (
    <View style={[
      s.tabBar,
      { backgroundColor: c.card, borderTopColor: c.border },
      isDesktop && s.tabBarDesktop,
    ]}>
      {tabs.map((tab, i) => (
        <TouchableOpacity key={tab.key} onPress={() => goTo(i)}
          style={[s.tabItem, isDesktop && s.tabItemDesktop]}>
          <Text style={[s.tabEmoji, { opacity: activeTab === i ? 1 : 0.45 }, isDesktop && s.tabEmojiDesktop]}>{tab.emoji}</Text>
          <Text style={[s.tabLabel, { color: activeTab === i ? c.tint : c.icon }, isDesktop && s.tabLabelDesktop]}>{tab.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  )

  const content = (
    <View style={[s.contentWrap, isTablet && { maxWidth: 680, alignSelf: 'center', width: '100%' }]}>
      {screens[activeTab]}
    </View>
  )

  if (Platform.OS === 'web') {
    if (isDesktop) {
      // Desktop: sidebar navigation
      return (
        <View style={[s.desktopLayout, { backgroundColor: c.background }]}>
          <View style={[s.sidebar, { backgroundColor: c.card, borderRightColor: c.border }]}>
            <View style={s.sidebarLogo}>
              <Text style={s.sidebarLogoEmoji}>💙</Text>
              <Text style={[s.sidebarLogoText, { color: c.tint }]}>MindCare</Text>
            </View>
            {tabs.map((tab, i) => (
              <TouchableOpacity key={tab.key} onPress={() => goTo(i)}
                style={[s.sidebarItem, activeTab === i && { backgroundColor: c.tint + '15' }]}>
                <Text style={[s.sidebarEmoji]}>{tab.emoji}</Text>
                <Text style={[s.sidebarLabel, { color: activeTab === i ? c.tint : c.text }]}>{tab.label}</Text>
                {activeTab === i && <View style={[s.sidebarDot, { backgroundColor: c.tint }]} />}
              </TouchableOpacity>
            ))}
          </View>
          <View style={[s.desktopMain, { backgroundColor: c.background }]}>
            <View style={{ maxWidth: 680, width: '100%', alignSelf: 'center', flex: 1 }}>
              {screens[activeTab]}
            </View>
          </View>
        </View>
      )
    }

    // Mobile/Tablet web: bottom tab
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <View style={[s.contentWrap, isTablet && { maxWidth: 680, alignSelf: 'center', width: '100%' }]}>
          {screens[activeTab]}
        </View>
        {tabBar}
      </View>
    )
  }

  // Native mobile
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={e => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width)
          setActiveTab(idx)
        }}
        style={{ flex: 1 }}
      >
        {screens.map((screen, i) => (
          <View key={i} style={{ width }}>
            {screen}
          </View>
        ))}
      </ScrollView>
      {tabBar}
    </View>
  )
}

const s = StyleSheet.create({
  tabBar: { flexDirection: 'row', borderTopWidth: 1, paddingBottom: 20, paddingTop: 8, height: 68 },
  tabBarDesktop: { display: 'none' as any },
  tabItem: { flex: 1, alignItems: 'center', gap: 2 },
  tabItemDesktop: { paddingHorizontal: 16 },
  tabEmoji: { fontSize: 22 },
  tabEmojiDesktop: { fontSize: 26 },
  tabLabel: { fontSize: 10, fontWeight: '600' },
  tabLabelDesktop: { fontSize: 13 },
  contentWrap: { flex: 1 },
  desktopLayout: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 220, borderRightWidth: 1, paddingTop: 32, paddingHorizontal: 12, gap: 4 },
  sidebarLogo: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, marginBottom: 24 },
  sidebarLogoEmoji: { fontSize: 28 },
  sidebarLogoText: { fontSize: 20, fontWeight: '700' },
  sidebarItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 14 },
  sidebarEmoji: { fontSize: 20 },
  sidebarLabel: { fontSize: 14, fontWeight: '600', flex: 1 },
  sidebarDot: { width: 8, height: 8, borderRadius: 4 },
  desktopMain: { flex: 1 },
})
