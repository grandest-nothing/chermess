import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { TAB_BAR_HEIGHT, motion } from '@/theme/motion';
import { LearnIcon, PodiumIcon, PuzzleIcon, RookIcon } from './icons';

const TABS: Record<string, { label: string; Icon: (p: { size?: number; color: string }) => React.JSX.Element }> = {
  index: { label: 'Home', Icon: RookIcon },
  puzzles: { label: 'Puzzles', Icon: PuzzleIcon },
  learn: { label: 'Learn', Icon: LearnIcon },
  scoreboard: { label: 'Scores', Icon: PodiumIcon },
};

function Item({ name, focused, onPress }: { name: string; focused: boolean; onPress: () => void }) {
  const tab = TABS[name];
  const p = useSharedValue(focused ? 1 : 0);
  const press = useSharedValue(1);
  useEffect(() => {
    p.value = withTiming(focused ? 1 : 0, motion.quick);
  }, [focused, p]);
  const icon = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * p.value }, { scale: (1 + 0.1 * p.value) * press.value }],
  }));
  const label = useAnimatedStyle(() => ({ opacity: 0.55 + 0.45 * p.value }));
  if (!tab) return null;
  const color = focused ? colors.amber : colors.muted;
  return (
    <Pressable
      style={styles.item}
      onPress={onPress}
      onPressIn={() => {
        press.value = withTiming(0.88, { duration: 80 });
      }}
      onPressOut={() => {
        press.value = withTiming(1, { duration: 140 });
      }}
      accessibilityRole="button"
      accessibilityLabel={tab.label}
    >
      <Animated.View style={icon}>
        <tab.Icon color={color} />
      </Animated.View>
      <Animated.Text style={[styles.label, { color }, label]}>{tab.label}</Animated.Text>
    </Pressable>
  );
}

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const itemW = width / state.routes.length;
  const x = useSharedValue(0);
  const placed = useRef(false);
  useEffect(() => {
    if (!width) return;
    if (!placed.current) {
      x.value = state.index * itemW;
      placed.current = true;
    } else {
      x.value = withSpring(state.index * itemW, motion.slide);
    }
  }, [state.index, itemW, width, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom, height: TAB_BAR_HEIGHT + insets.bottom }]}>
      <View style={styles.row} onLayout={onLayout}>
        {width > 0 ? (
          <Animated.View style={[styles.pill, { width: itemW - 16 }, pill]} pointerEvents="none" />
        ) : null}
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          return (
            <Item
              key={route.key}
              name={route.name}
              focused={focused}
              onPress={() => {
                const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !e.defaultPrevented) navigation.navigate(route.name as never);
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: '#1E1240', borderTopWidth: 2, borderTopColor: colors.surface, alignItems: 'center' },
  row: { flexDirection: 'row', width: '100%', maxWidth: 560, height: TAB_BAR_HEIGHT, alignItems: 'center' },
  pill: {
    position: 'absolute',
    left: 8,
    top: 6,
    height: TAB_BAR_HEIGHT - 12,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  item: { flex: 1, height: TAB_BAR_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '800' },
});
