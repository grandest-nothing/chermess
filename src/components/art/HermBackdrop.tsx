import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Herm, type Face } from './Herm';

// A big, quiet Herm behind the content. Same violet tones as the scenes, no new colors.
export function HermBackdrop({ face = 'happy', bottom = 0, opacity = 0.5 }: { face?: Face; bottom?: number; opacity?: number }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width, 560) * 0.86;
  const f = useSharedValue(0);
  useEffect(() => {
    f.value = withRepeat(withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [f]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: (f.value - 0.5) * 12 }] }));
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: bottom }]}>
      <Animated.View style={[{ width: size, height: size * 1.12, opacity }, a]}>
        <Svg width={size} height={size * 1.12} viewBox="-14 -16 138 154">
          <Herm lh={[2, 100]} rh={[108, 100]} face={face} />
        </Svg>
      </Animated.View>
    </View>
  );
}
