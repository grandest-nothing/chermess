import { useCallback, useMemo, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Page } from '@/components/ui/Page';
import { Reveal } from '@/components/ui/Reveal';
import { allTime, monthlyPvp, weekly, type Player } from '@/content/sampleBoard';
import { monthKey, useStore } from '@/lib/store';
import { colors } from '@/theme/colors';
import { motion } from '@/theme/motion';
import { ui } from '@/theme/ui';

function Avatar({ name, size = 44, you }: { name: string; size?: number; you?: boolean }) {
  return (
    <View style={[s.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: you ? colors.amber : colors.violet }]}>
      <Text style={{ color: you ? colors.ink : 'white', fontWeight: '800', fontSize: size * 0.4 }}>{name[0]}</Text>
    </View>
  );
}

function PodiumBar({ height, rank, color }: { height: number; rank: number; color: string }) {
  const h = useSharedValue(0);
  useFocusEffect(
    useCallback(() => {
      h.value = 0;
      h.value = withDelay(350 + (rank === 1 ? 250 : rank === 2 ? 120 : 0), withTiming(height, { duration: 650, easing: Easing.out(Easing.cubic) }));
    }, [height, rank, h]),
  );
  const a = useAnimatedStyle(() => ({ height: h.value }));
  return (
    <Animated.View style={[s.bar, { backgroundColor: color }, a]}>
      <Text style={s.barRank}>{rank}</Text>
    </Animated.View>
  );
}

function Podium({ top }: { top: Player[] }) {
  const order = [
    { p: top[1], rank: 2, h: 80, color: colors.lavender },
    { p: top[0], rank: 1, h: 112, color: colors.amber },
    { p: top[2], rank: 3, h: 60, color: colors.wood },
  ];
  return (
    <View style={s.podium}>
      {order.map(({ p, rank, h, color }) => (
        <View key={rank} style={s.podiumCol}>
          <Avatar name={p.name} size={rank === 1 ? 56 : 46} you={p.you} />
          <Text style={s.podName} numberOfLines={1}>{p.name}</Text>
          <Text style={ui.muted}>{p.xp.toLocaleString()} XP</Text>
          <PodiumBar height={h} rank={rank} color={color} />
        </View>
      ))}
    </View>
  );
}

function List({ data }: { data: Player[] }) {
  const sorted = useMemo(() => [...data].sort((a, b) => b.xp - a.xp), [data]);
  return (
    <View style={{ gap: 10 }}>
      <Reveal index={0}>
        <View style={ui.card}>
          <Podium top={sorted.slice(0, 3)} />
        </View>
      </Reveal>
      {sorted.slice(3).map((p, i) => (
        <Reveal key={`${p.name}-${i}`} index={i + 1} from={14}>
          <View style={[ui.card, s.row, p.you && s.you]}>
            <Text style={s.rank}>{i + 4}</Text>
            <Avatar name={p.name} size={40} you={p.you} />
            <Text style={[ui.body, { flex: 1 }]}>{p.name}</Text>
            <Text style={s.xp}>{p.xp.toLocaleString()} XP</Text>
          </View>
        </Reveal>
      ))}
    </View>
  );
}

const MODES = ['Week', 'All time', 'PvP month'];
const NOTES = [
  'XP from lessons, puzzles and games this week (Monday to Sunday).',
  'All the XP you have ever earned.',
  'Only XP won in player-versus-player games this month. Online play opens after Unit 10.',
];

export default function Scoreboard() {
  const [mode, setMode] = useState(0);
  const name = useStore((st) => st.profile.name);
  const xp = useStore((st) => st.xp);
  const weekXp = useStore((st) => st.week.xp);
  const pvp = useStore((st) => st.pvp);
  const pvpXp = pvp.month === monthKey() ? pvp.xp : 0;
  // Your row is real; the other names are samples until online leaderboards exist.
  const data = useMemo(() => {
    const base = mode === 0 ? weekly : mode === 1 ? allTime : monthlyPvp;
    const mine = mode === 0 ? weekXp : mode === 1 ? xp : pvpXp;
    return [...base, { name, xp: mine, you: true }];
  }, [mode, name, xp, weekXp, pvpXp]);
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const pick = (i: number) => {
    setMode(i);
    x.value = withSpring((i * (w - 8)) / MODES.length, motion.slide);
  };
  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width);
  const header = (
    <Reveal index={0}>
      <Text style={ui.h1}>Scoreboard</Text>
      <Text style={ui.muted}>{NOTES[mode]} Other players are samples for now.</Text>
    </Reveal>
  );
  return (
    <Page header={header} topExtra={80}>
      <Reveal index={1}>
        <View style={s.seg} onLayout={onLayout}>
          {w > 0 ? <Animated.View style={[s.segPill, { width: (w - 8) / MODES.length }, pill]} /> : null}
          {MODES.map((m, i) => (
            <Pressable key={m} style={s.segItem} onPress={() => pick(i)}>
              <Text style={[s.segText, mode === i && { color: colors.parchment }]}>{m}</Text>
            </Pressable>
          ))}
        </View>
      </Reveal>
      <View key={mode}>
        <List data={data} />
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 12 },
  podiumCol: { flex: 1, alignItems: 'center', gap: 4 },
  podName: { color: colors.parchment, fontWeight: '800', fontSize: 14 },
  bar: { width: '100%', borderTopLeftRadius: 12, borderTopRightRadius: 12, alignItems: 'center', paddingTop: 8, marginTop: 6 },
  barRank: { color: colors.ink, fontWeight: '800', fontSize: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  you: { borderColor: colors.amber, borderWidth: 2 },
  rank: { color: colors.muted, fontWeight: '800', width: 22, textAlign: 'center' },
  xp: { color: colors.lavender, fontWeight: '800' },
  seg: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 16, padding: 4 },
  segPill: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: 12, backgroundColor: colors.violet },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 10 },
  segText: { color: colors.muted, fontWeight: '800' },
});
