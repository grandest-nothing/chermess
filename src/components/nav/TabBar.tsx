import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { TAB_BAR_HEIGHT, TAB_FLOAT, motion } from '@/theme/motion';
import { LearnIcon, PodiumIcon, PuzzleIcon, RookIcon } from './icons';

type IconType = (p: { size?: number; color: string }) => React.JSX.Element;

const TABS: { label: string; href: string; Icon: IconType }[] = [
  { label: 'Home', href: '/', Icon: RookIcon },
  { label: 'Puzzles', href: '/puzzles', Icon: PuzzleIcon },
  { label: 'Learn', href: '/learn', Icon: LearnIcon },
  { label: 'Scores', href: '/scoreboard', Icon: PodiumIcon },
];

function indexFromPath(path: string): number {
  if (path.startsWith('/puzzles')) return 1;
  if (path.startsWith('/learn')) return 2;
  if (path.startsWith('/scoreboard')) return 3;
  return 0;
}

function Item({ tab, focused }: { tab: (typeof TABS)[number]; focused: boolean }) {
  const p = useSharedValue(focused ? 1 : 0);
  const press = useSharedValue(1);
  useEffect(() => {
    p.value = withTiming(focused ? 1 : 0, motion.quick);
  }, [focused, p]);
  const inner = useAnimatedStyle(() => ({
    opacity: 0.42 + 0.58 * p.value,
    transform: [{ translateY: -2 * p.value }, { scale: (1 + 0.08 * p.value) * press.value }],
  }));
  const color = focused ? colors.amber : colors.lavender;
  return (
    <Pressable
      style={styles.item}
      onPress={() => router.navigate(tab.href as never)}
      onPressIn={() => {
        press.value = withTiming(0.9, { duration: 80 });
      }}
      onPressOut={() => {
        press.value = withTiming(1, { duration: 140 });
      }}
      role="tab"
      accessibilityLabel={tab.label}
    >
      <Animated.View style={[styles.inner, inner]} pointerEvents="none">
        <tab.Icon color={color} />
        <Animated.Text style={[styles.label, { color }]}>{tab.label.toUpperCase()}</Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const glass: object =
  Platform.OS === 'web'
    ? { backdropFilter: 'blur(22px) saturate(170%)', WebkitBackdropFilter: 'blur(22px) saturate(170%)' }
    : {};

export function TabBar() {
  const insets = useSafeAreaInsets();
  const index = indexFromPath(usePathname());
  const [width, setWidth] = useState(0);
  const itemW = width / TABS.length;
  const x = useSharedValue(0);
  const placed = useRef(false);
  useEffect(() => {
    if (!width) return;
    if (!placed.current) {
      x.value = index * itemW;
      placed.current = true;
    } else {
      x.value = withSpring(index * itemW, motion.slide);
    }
  }, [index, itemW, width, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + TAB_FLOAT }]}>
      <View style={[styles.bar, glass, Platform.OS !== 'web' && { backgroundColor: 'rgba(30,18,64,0.82)' }]}>
        <View style={styles.shine} pointerEvents="none" />
        <View style={styles.row} onLayout={onLayout}>
          {width > 0 ? <Animated.View style={[styles.pill, { width: itemW - 12 }, pill]} pointerEvents="none" /> : null}
          {TABS.map((tab, i) => (
            <Item key={tab.href} tab={tab} focused={index === i} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16, zIndex: 100 },
  bar: {
    width: '100%',
    maxWidth: 520,
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    backgroundColor: 'rgba(30,18,64,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(183,156,255,0.22)',
    overflow: 'hidden',
    elevation: 20,
  },
  shine: { position: 'absolute', top: 0, left: 24, right: 24, height: 1, backgroundColor: 'rgba(255,255,255,0.22)' },
  row: { flexDirection: 'row', flex: 1, alignItems: 'center' },
  pill: {
    position: 'absolute',
    left: 6,
    top: 6,
    height: TAB_BAR_HEIGHT - 14,
    borderRadius: (TAB_BAR_HEIGHT - 14) / 2,
    backgroundColor: 'rgba(124,77,255,0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  item: { flex: 1, height: TAB_BAR_HEIGHT - 2, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  inner: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 10, letterSpacing: 0.8 },
});
