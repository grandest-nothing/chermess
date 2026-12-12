import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme/colors';

const web: object =
  Platform.OS === 'web'
    ? {
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        maskImage: 'linear-gradient(to bottom, black 55%, transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent)',
      }
    : {};

// Frosted strip at the top of the screen. Content scrolls behind it and fades out.
export function TopGlass({ height }: { height: number }) {
  return (
    <View pointerEvents="none" style={[styles.wrap, { height }]}>
      <View style={[StyleSheet.absoluteFill, web]} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="topGlass" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.bg} stopOpacity="0.88" />
            <Stop offset="0.6" stopColor={colors.bg} stopOpacity="0.6" />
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
