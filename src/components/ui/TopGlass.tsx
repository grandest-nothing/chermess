import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme/colors';

const MASK = 'linear-gradient(to bottom, black 0%, black 55%, rgba(0,0,0,0.75) 68%, rgba(0,0,0,0.4) 82%, rgba(0,0,0,0.12) 93%, transparent 100%)';

const web: object =
  Platform.OS === 'web'
    ? {
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        maskImage: MASK,
        WebkitMaskImage: MASK,
      }
    : {};

// Frosted strip at the top of the screen. Content scrolls behind it and fades out smoothly.
export function TopGlass({ height }: { height: number }) {
  return (
    <View pointerEvents="none" style={[styles.wrap, { height }]}>
      <View style={[StyleSheet.absoluteFill, web]} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="topGlass" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.bg} stopOpacity="0.9" />
            <Stop offset="0.55" stopColor={colors.bg} stopOpacity="0.72" />
            <Stop offset="0.75" stopColor={colors.bg} stopOpacity="0.4" />
            <Stop offset="0.9" stopColor={colors.bg} stopOpacity="0.12" />
            <Stop offset="1" stopColor={colors.bg} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#topGlass)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 5 },
});
