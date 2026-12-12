import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckIcon, CrownIcon, LockIcon, PlayIcon } from '@/components/nav/icons';
import { Page } from '@/components/ui/Page';
import { Reveal } from '@/components/ui/Reveal';
import { demo } from '@/content/demo';
import { section1Units, sectionNames } from '@/content/sections';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

const ROW = 96;
type Status = 'done' | 'current' | 'locked';

function Node({ x, y, test, status }: { x: number; y: number; test: boolean; status: Status }) {
  const size = test ? 80 : 68;
  const pulse = useSharedValue(0);
  const bob = useSharedValue(0);
  const shake = useSharedValue(0);
  useEffect(() => {
    if (status !== 'current') return;
    pulse.value = withRepeat(withTiming(1, { duration: 1500 }), -1, false);
    bob.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
  }, [status, pulse, bob]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.6 * (1 - pulse.value), transform: [{ scale: 1 + 0.4 * pulse.value }] }));
  const tag = useAnimatedStyle(() => ({ transform: [{ translateY: -6 * bob.value }] }));
  const body = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const bg = status === 'done' ? colors.success : status === 'current' ? colors.amber : colors.surface;
  const edge = status === 'done' ? '#3C964A' : status === 'current' ? '#C98A10' : '#22123F';
  const fg = status === 'locked' ? colors.muted : status === 'current' ? colors.ink : 'white';
  const Icon = status === 'locked' ? LockIcon : test ? CrownIcon : status === 'done' ? CheckIcon : PlayIcon;

  const onPress = () => {
    if (status === 'locked') {
      shake.value = withSequence(
        withTiming(-7, { duration: 50 }),
        withTiming(7, { duration: 80 }),
        withTiming(-5, { duration: 70 }),
        withTiming(0, { duration: 60 }),
      );
      return;
    }
    router.push('/play');
  };

  return (
    <View style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size }}>
      {status === 'current' ? (
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: size / 2, borderWidth: 4, borderColor: colors.amber }, ring]} />
      ) : null}
      {status === 'current' ? (
        <Animated.View style={[s.tag, tag]}>
          <Text style={s.tagText}>START</Text>
        </Animated.View>
      ) : null}
      <Animated.View style={[{ flex: 1 }, body]}>
        <Pressable_ onPress={onPress} style={[s.node, { borderRadius: size / 2, backgroundColor: bg, borderBottomColor: edge }]}>
          <Icon size={test ? 36 : 30} color={fg} />
        </Pressable_>
      </Animated.View>
    </View>
  );
}

import { PressableScale } from '@/components/ui/PressableScale';
function Pressable_({ onPress, style, children }: { onPress: () => void; style: object; children: React.ReactNode }) {
  return (
    <PressableScale onPress={onPress} scaleTo={0.92} style={[{ flex: 1 }, style]}>
      {children}
    </PressableScale>
  );
}

function pathD(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    d += ` C${a.x} ${a.y + ROW / 2} ${b.x} ${b.y - ROW / 2} ${b.x} ${b.y}`;
  }
  return d;
}

function Unit({ unit, width }: { unit: number; width: number }) {
  const amp = Math.min(70, width * 0.2);
  const pts = Array.from({ length: 10 }, (_, i) => ({
    x: width / 2 + Math.sin((unit * 10 + i) * 0.85) * amp,
    y: ROW / 2 + i * ROW,
  }));
  const first = unit * 10;
  const doneCount = Math.max(0, Math.min(10, demo.currentNode - first + 1));
  return (
    <View>
      <View style={[ui.card, s.unitHead]}>
        <Text style={ui.eyebrow}>UNIT {unit + 1}</Text>
        <Text style={ui.h2}>{section1Units[unit]}</Text>
      </View>
      <View style={{ width, height: ROW * 10, marginTop: 8 }}>
        <Svg width={width} height={ROW * 10} style={StyleSheet.absoluteFill}>
          <Path d={pathD(pts)} stroke={colors.surface} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 14" fill="none" />
          {doneCount > 1 ? (
            <Path d={pathD(pts.slice(0, doneCount))} stroke={colors.success} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 14" fill="none" />
          ) : null}
        </Svg>
        {pts.map((p, i) => {
          const g = first + i;
          const status: Status = g < demo.currentNode ? 'done' : g === demo.currentNode ? 'current' : 'locked';
          return <Node key={i} x={p.x} y={p.y} test={i === 9} status={status} />;
        })}
      </View>
    </View>
  );
}

export default function Learn() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = Math.min(width - 32, 520);
  const scrollY = useSharedValue(0);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const [units] = useState(() => Array.from({ length: 10 }, (_, i) => i));

  useEffect(() => {
    const y = Math.max(0, 80 + ROW * demo.currentNode - 220);
    const t = setTimeout(() => ref.current?.scrollTo({ y, animated: true }), 450);
    return () => clearTimeout(t);
  }, [ref]);

  const headBg = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, 40], [0, 1], 'clamp') }));
  const header = (
    <View style={[s.header, { paddingTop: insets.top + 8 }]} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg, borderBottomWidth: 2, borderBottomColor: colors.surface }, headBg]} />
      <Text style={ui.eyebrow}>SECTION 1</Text>
      <Text style={ui.h2}>{sectionNames[0]}</Text>
    </View>
  );

  return (
    <Page scrollY={scrollY} scrollRef={ref} header={header} topExtra={52}>
      {units.map((u) => (
        <Reveal key={u} index={u === 0 ? 0 : 1} style={{ alignItems: 'center' }}>
          <Unit unit={u} width={w} />
        </Reveal>
      ))}
    </Page>
  );
}

const s = StyleSheet.create({
  header: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: 10 },
  unitHead: { gap: 2 },
  node: { alignItems: 'center', justifyContent: 'center', borderBottomWidth: 6 },
  tag: {
    position: 'absolute',
    top: -34,
    alignSelf: 'center',
    backgroundColor: colors.parchment,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    zIndex: 2,
  },
  tagText: { color: colors.ink, fontWeight: '800', fontSize: 12 },
});
