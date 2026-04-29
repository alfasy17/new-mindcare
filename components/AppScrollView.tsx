import { ScrollView, ScrollViewProps } from 'react-native'

// Drop-in replacement for ScrollView — hides scrollbar by default
export default function AppScrollView({ children, ...props }: ScrollViewProps) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      {...props}
    >
      {children}
    </ScrollView>
  )
}

// Also export as ScrollView so files can import ScrollView from here
export { AppScrollView as ScrollView }
