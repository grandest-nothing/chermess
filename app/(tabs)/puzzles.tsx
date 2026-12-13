import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CheckIcon, FlameIcon } from '@/components/nav/icons';
import { MiniBoard } from '@/components/puzzle/MiniBoard';
import { Page } from '@/components/ui/Page';
import { PressableScale } from '@/components/ui/PressableScale';
import { Reveal } from '@/components/ui/Reveal';
import { demo } from '@/content/demo';
import { dailyPuzzle, puzzles } from '@/content/puzzles';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function Puzzles() {
  const today = dailyPuzzle();
  const todayIdx = (new Date().getDay() + 6) % 7;
  const dateText = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const header = (
    <Reveal index={0}>
      <Text style={ui.h1}>Puzzles</Text>
      <Text style={ui.muted}>{dateText}</Text>
    </Reveal>
  );
  return (
    <Page header={header} topExtra={58}>
      <Reveal index={1}>
        <PressableScale style={[ui.card, s.daily]} onPress={() => router.push({ pathname: '/puzzle', params: { id: today.id } })}>
          <Text style={ui.eyebrow}>DAILY PUZZLE</Text>
          <MiniBoard fen={today.fen} size={230} />
          <Text style={ui.h2}>{today.title}</Text>
          <Text style={ui.muted}>{today.goal}</Text>
          <View style={[ui.button, ui.primary, { alignSelf: 'stretch' }]}>
            <Text style={ui.buttonText}>Solve it</Text>
          </View>
        </PressableScale>
      </Reveal>

      <Reveal index={2}>
        <View style={ui.card}>
          <View style={s.streakHead}>
            <FlameIcon size={20} color={colors.amber} />
            <Text style={ui.h2}>{demo.streak} day streak</Text>
          </View>
          <View style={s.week}>
            {DAYS.map((d, i) => {
              const done = i < todayIdx && demo.solvedWeekdays[i];
              const isToday = i === todayIdx;
              return (
                <View key={i} style={s.day}>
                  <View style={[s.dot, done && s.dotDone, isToday && s.dotToday]}>
                    {done ? <CheckIcon size={16} color="white" /> : null}
                  </View>
                  <Text style={ui.muted}>{d}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </Reveal>

      <Reveal index={3}>
        <Text style={[ui.h2, { marginBottom: 8 }]}>Practice</Text>
        <View style={{ gap: 10 }}>
          {puzzles.map((p) => (
            <PressableScale
              key={p.id}
              style={[ui.card, s.row]}
              onPress={() => router.push({ pathname: '/puzzle', params: { id: p.id } })}
            >
              <View style={{ flex: 1 }}>
                <Text style={ui.body}>{p.title}</Text>
                <Text style={ui.muted}>{p.theme}</Text>
              </View>
              <Text style={{ color: colors.amber, fontWeight: '800' }}>{'●'.repeat(p.difficulty)}</Text>
            </PressableScale>
          ))}
        </View>
      </Reveal>
    </Page>
  );
}

const s = StyleSheet.create({
  daily: { alignItems: 'center', gap: 12 },
  streakHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 6 },
  dot: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: colors.success },
  dotToday: { borderWidth: 3, borderColor: colors.amber },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
});
