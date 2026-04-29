import { useEffect, useRef } from 'react'
import { Animated, StyleSheet } from 'react-native'

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current
  const translateY = useRef(new Animated.Value(16)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start()
  }, [])

  return (
    <Animated.View style={[s.container, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  )
}

const s = StyleSheet.create({ container: { flex: 1 } })
