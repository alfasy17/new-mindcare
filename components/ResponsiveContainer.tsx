import { View, useWindowDimensions, StyleSheet } from 'react-native'

interface Props {
  children: React.ReactNode
  style?: object
}

export default function ResponsiveContainer({ children, style }: Props) {
  const { width } = useWindowDimensions()
  const isTablet = width >= 768

  return (
    <View style={[styles.outer, style]}>
      <View style={[styles.inner, isTablet && { maxWidth: 680, alignSelf: 'center', width: '100%' }]}>
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  outer: { flex: 1 },
  inner: { flex: 1 },
})
