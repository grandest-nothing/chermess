import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PressableScale } from '@/components/ui/PressableScale';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

// Arrow-only back button used on full-screen pages.
export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} style={[ui.button, ui.secondary, s.btn]}>
      <Svg width={28} height={28} viewBox="0 0 24 24">
        <Path d="M19.5 12H5.5" stroke={colors.parchment} strokeWidth={3} strokeLinecap="round" fill="none" />
        <Path d="M11.5 5.5L5 12l6.5 6.5" stroke={colors.parchment} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </PressableScale>
  );
}

const s = StyleSheet.create({
  btn: { paddingVertical: 8, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
});
