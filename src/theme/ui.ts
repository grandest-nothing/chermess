import { StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';

export const ui = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 16,
    borderBottomWidth: 5,
    borderBottomColor: '#22123F',
  },
  h1: { color: colors.parchment, fontSize: 28, fontWeight: '800' },
  h2: { color: colors.parchment, fontSize: 18, fontWeight: '800' },
  body: { color: colors.parchment, fontSize: 15, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  eyebrow: { color: colors.lavender, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  bubble: {
    backgroundColor: colors.surface,
    borderColor: colors.violet,
    borderWidth: 2,
    borderRadius: 18,
    padding: 14,
  },
  bubbleText: { color: colors.parchment, fontSize: 16, fontWeight: '600' },
  button: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 16, alignItems: 'center', borderBottomWidth: 5 },
  primary: { backgroundColor: colors.success, borderBottomColor: '#3C964A' },
  secondary: { backgroundColor: colors.surface, borderBottomColor: '#22123F' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '800' },
});
