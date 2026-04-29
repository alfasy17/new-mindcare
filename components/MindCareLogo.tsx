import { View, Text, StyleSheet } from 'react-native'
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg'

interface Props {
  size?: number
  showText?: boolean
  dark?: boolean
}

export default function MindCareLogo({ size = 80, showText = true, dark = true }: Props) {
  const s = size
  const heart = s * 0.55

  return (
    <View style={styles.wrap}>
      {/* Circle background */}
      <View style={[styles.circle, { width: s, height: s, borderRadius: s / 2, backgroundColor: dark ? '#0D2137' : '#E0F7F4' }]}>
        <Svg width={heart} height={heart} viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id="hg" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#14B8A6" />
              <Stop offset="100%" stopColor="#3B82F6" />
            </LinearGradient>
          </Defs>
          {/* Heart shape */}
          <Path
            d="M50 85 C50 85 10 55 10 30 C10 18 20 10 30 10 C38 10 45 15 50 22 C55 15 62 10 70 10 C80 10 90 18 90 30 C90 55 50 85 50 85Z"
            fill="url(#hg)"
          />
          {/* Wave line */}
          <Path
            d="M20 50 Q30 42 40 50 Q50 58 60 50 Q70 42 80 50"
            stroke="white"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </Svg>
      </View>
      {showText && (
        <Text style={[styles.text, { fontSize: s * 0.28, color: '#14B8A6' }]}>MindCare</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  circle: { alignItems: 'center', justifyContent: 'center', shadowColor: '#14B8A6', shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },
  text: { fontWeight: '700', letterSpacing: 0.5 },
})
