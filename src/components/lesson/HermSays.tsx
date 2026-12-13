import { StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';
import { Herm, type Face } from '@/components/art/Herm';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

// Herm with a speech bubble. Used by lessons and games.
// The row never gets shorter than Herm himself, so short and long lines keep the board in the same place.
export function HermSays({ text, face = 'happy', tone = 'plain', size = 64 }: { text: string; face?: Face; tone?: 'plain' | 'good' | 'bad'; size?: number }) {
  const border = tone === 'good' ? colors.success : tone === 'bad' ? '#F05A6E' : colors.violet;
  return (
    <View style={[s.row, { minHeight: size * 1.36 }]}>
      <Svg width={size} height={size * 1.36} viewBox="0 0 100 136">
        <Herm face={face} />
      </Svg>
      <View style={[ui.bubble, s.bubble, { borderColor: border }]}>
        <View style={[s.tail, { borderRightColor: border }]} />
        <Text style={s.text}>{text}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%' },
  bubble: { flex: 1, paddingVertical: 10 },
  tail: {
    position: 'absolute',
    left: -10,
    top: '50%',
    marginTop: -8,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  text: { color: colors.parchment, fontSize: 16, lineHeight: 22 },
});
