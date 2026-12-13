import { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { UnitArt } from '@/components/art/UnitArt';
import { CheckIcon, CrownIcon, LockIcon, PlayIcon } from '@/components/nav/icons';
import { PressableScale } from '@/components/ui/PressableScale';
import { Reveal } from '@/components/ui/Reveal';
import { TopGlass } from '@/components/ui/TopGlass';
import { section1Units, sectionNames } from '@/content/sections';
import { useProgress, type NodeInfo, type Progress } from '@/lib/progress';
import { useTopInset } from '@/lib/useTopInset';
import { colors } from '@/theme/colors';
import { TAB_BAR_HEIGHT, TAB_FLOAT } from '@/theme/motion';
import { ui } from '@/theme/ui';

const ROW = 96;
const HEAD = 104;
const GAP = 16;
// Room above the first node so its bobbing tag never slides under the unit card.
const LEAD = 36;
const PATH_H = LEAD + ROW * 10;
const BLOCK = HEAD + 8 + PATH_H + GAP;

function Node({ x, y, test, info, node }: { x: number; y: number; test: boolean; info: NodeInfo; node: number }) {
  const { status, tag } = info;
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
  const tagAnim = useAnimatedStyle(() => ({ transform: [{ translateY: -6 * bob.value }] }));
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
    router.push(`/lesson/${node}`);
  };

  return (
    <View style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size }}>
      {status === 'current' ? (
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: size / 2, borderWidth: 4, borderColor: colors.amber }, ring]} />
      ) : null}
      {tag ? (
        <Animated.View style={[s.tagWrap, { left: (size - 100) / 2 }, tagAnim]}>
          <View style={s.tag}>
            <Text style={s.tagText}>{tag}</Text>
          </View>
        </Animated.View>
      ) : null}
      <Animated.View style={[{ width: size, height: size }, body]}>
        <PressableScale
          onPress={onPress}
          scaleTo={0.92}
          style={[s.node, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderBottomColor: edge }]}
        >
          <Icon size={test ? 36 : 30} color={fg} />
        </PressableScale>
      </Animated.View>
    </View>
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

function UnitBody({ unit, width, offset, scrollY, progress }: { unit: number; width: number; offset: number; scrollY: SharedValue<number>; progress: Progress }) {
  const { isDone, nodeInfo } = progress;
  const amp = Math.min(70, width * 0.2);
  const first = unit * 10;
  const pts = Array.from({ length: 10 }, (_, i) => ({
    x: width / 2 + Math.sin((first + i) * 0.85) * amp,
    y: LEAD + ROW / 2 + i * ROW,
  }));
  let lead = 0;
  while (lead < 10 && isDone(first + lead)) lead++;
  return (
    <View style={{ width, height: BLOCK - GAP, marginBottom: GAP }}>
      <View style={{ height: HEAD }} />
      <View style={{ width, height: PATH_H, marginTop: 8 }}>
        <UnitArt unit={unit} width={width} unitOffset={offset} scrollY={scrollY} />
        <Svg width={width} height={PATH_H} style={StyleSheet.absoluteFill}>
          <Path d={pathD(pts)} stroke={colors.surface} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 14" fill="none" />
          {lead > 0 ? (
            <Path d={pathD(pts.slice(0, Math.min(10, lead + 1)))} stroke={colors.success} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 14" fill="none" />
          ) : null}
        </Svg>
        {pts.map((p, i) => (
          <Node key={i} node={first + i} x={p.x} y={p.y} test={i === 9} info={nodeInfo(first + i)} />
        ))}
      </View>
    </View>
  );
}

function UnitHeader({
  unit,
  width,
  left,
  top,
  stickY,
  scrollY,
  progress,
}: {
  progress: Progress;
  unit: number;
  width: number;
  left: number;
  top: number;
  stickY: number;
  scrollY: SharedValue<number>;
}) {
  const a = useAnimatedStyle(() => {
    const natural = top - scrollY.value;
    let t = Math.max(natural, stickY);
    if (unit < 9) t = Math.min(t, natural + BLOCK - HEAD - 10);
    return { transform: [{ translateY: t }] };
  });
  const { isDone, lessonsDone, unitUnlocked } = progress;
  const first = unit * 10;
  const note = !unitUnlocked(unit)
    ? `Locked. Pass the Unit ${unit} test to open it.`
    : !isDone(first + 9) && !lessonsDone(unit)
      ? 'Know this already? Test out to skip ahead.'
      : null;
  return (
    <Animated.View style={[s.headWrap, { left, width }, a]}>
      <View style={[ui.card, s.head]}>
        <Text style={[ui.eyebrow, s.eyebrow]}>UNIT {unit + 1}</Text>
        <Text style={[ui.h2, s.name]} numberOfLines={1}>{section1Units[unit]}</Text>
        {note ? <Text style={[ui.muted, s.note]} numberOfLines={1}>{note}</Text> : null}
      </View>
    </Animated.View>
  );
}

const UNITS = Array.from({ length: 10 }, (_, i) => i);

export default function Learn() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const topInset = useTopInset();
  const w = Math.min(width - 32, 520);
  const left = (width - w) / 2;
  const stickY = topInset + 64;
  const progress = useProgress();
  const scrollY = useSharedValue(0);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  useEffect(() => {
    const g = progress.firstOpenNode();
    const y = Math.max(0, Math.floor(g / 10) * BLOCK + HEAD + 8 + LEAD + (g % 10) * ROW - 220);
    const t = setTimeout(() => ref.current?.scrollTo({ y, animated: true }), 450);
    return () => clearTimeout(t);
    // Scroll once on open, not on every progress change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  return (
    <View style={{ flex: 1 }}>
      <Reveal index={0} from={10} style={{ flex: 1 }}>
        <Animated.ScrollView
          ref={ref}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          bounces
          alwaysBounceVertical
          overScrollMode="always"
          decelerationRate="normal"
          contentContainerStyle={{
            paddingTop: stickY,
            paddingBottom: TAB_BAR_HEIGHT + TAB_FLOAT + insets.bottom + 60,
            alignItems: 'center',
          }}
        >
          {UNITS.map((u) => (
            <UnitBody key={u} progress={progress} unit={u} width={w} offset={stickY + u * BLOCK + HEAD + 8} scrollY={scrollY} />
          ))}
        </Animated.ScrollView>
      </Reveal>

      <TopGlass height={stickY + HEAD + 44} />

      <View pointerEvents="none" style={s.overlay}>
        {UNITS.map((u) => (
          <UnitHeader key={u} progress={progress} unit={u} width={w} left={left} top={stickY + u * BLOCK} stickY={stickY} scrollY={scrollY} />
        ))}
      </View>

      <View pointerEvents="none" style={[s.title, { top: topInset }]}>
        <Text style={[ui.eyebrow, s.eyebrow]}>SECTION 1</Text>
        <Text style={[ui.h2, s.name]}>{sectionNames[0]}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 8 },
  title: { position: 'absolute', left: 20, right: 20, zIndex: 9 },
  headWrap: { position: 'absolute', top: 0, height: HEAD },
  head: { height: HEAD, justifyContent: 'center', gap: 2, paddingVertical: 10 },
  eyebrow: { lineHeight: 16 },
  name: { lineHeight: 28 },
  note: { lineHeight: 20 },
  node: { alignItems: 'center', justifyContent: 'center', borderBottomWidth: 6 },
  tagWrap: { position: 'absolute', top: -36, width: 100, alignItems: 'center', zIndex: 2 },
  tag: { backgroundColor: colors.parchment, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 10 },
  tagText: { color: colors.ink, fontSize: 12, lineHeight: 16 },
});
