import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1A1A2E',
    background: '#F0F4F8',
    card: '#FFFFFF',
    tint: '#0D9488',
    icon: '#64748B',
    tabIconDefault: '#94A3B8',
    tabIconSelected: '#0D9488',
    border: '#E2E8F0',
    subtext: '#64748B',
  },
  dark: {
    text: '#F1F5F9',
    background: '#0F172A',
    card: '#1E293B',
    tint: '#14B8A6',
    icon: '#94A3B8',
    tabIconDefault: '#64748B',
    tabIconSelected: '#14B8A6',
    border: '#334155',
    subtext: '#94A3B8',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
});
