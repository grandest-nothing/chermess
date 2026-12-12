import { useCallback, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { motion } from '@/theme/motion';

type Props = { index?: number; children: ReactNode; style?: StyleProp<ViewStyle>; from?: number };

export function Reveal({ index = 0, children, style, from = 18 }: Props) {
  const p = useSharedValue(0);
  useFocusEffect(
    useCallback(() => {
      p.value = 0;
      p.value = withDelay(Math.min(index, 10) * motion.stagger, withTiming(1, motion.enter));
    }, [index, p]),
  );
  const a = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * from }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}
