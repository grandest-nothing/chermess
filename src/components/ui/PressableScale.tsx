import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { playClick } from '@/lib/sound';

type Props = {
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  // Sizing for the touch area, for example flex or aspectRatio. The visible card then fills it.
  containerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  disabled?: boolean;
  // Skips the tap sound for buttons that make their own sound.
  silent?: boolean;
};

export function PressableScale({ onPress, children, style, containerStyle, scaleTo = 0.96, disabled, silent }: Props) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (!silent) playClick();
        onPress?.();
      }}
      style={containerStyle}
      onPressIn={() => {
        s.value = withTiming(scaleTo, { duration: 90 });
      }}
      onPressOut={() => {
        s.value = withTiming(1, { duration: 150 });
      }}
    >
      <Animated.View style={[containerStyle ? { flex: 1 } : null, style, a]}>{children}</Animated.View>
    </Pressable>
  );
}
