import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Board } from '@/components/board/Board';
import { HermSays } from '@/components/lesson/HermSays';
import { Avatar } from '@/components/ui/Avatar';
import { PressableScale } from '@/components/ui/PressableScale';
import { XP } from '@/config/xp';
import { botFor, botLevelFor, chooseMoveAsync } from '@/lib/engine/bot';
import { useLevel } from '@/lib/progress';
import { recordGame, useStore, type GameResult } from '@/lib/store';
import { useChessGame, type GameStatus } from '@/lib/useChessGame';
import { leave } from '@/lib/nav';
import { useTopInset } from '@/lib/useTopInset';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

// XP for games against the computer (same x10 scale as lessons). Losses pay a little for trying,
// but a loss in fewer than 5 moves pays nothing, so resigning at once can't be farmed.
const BOT_XP: Record<GameResult, number> = { win: XP.botWin, draw: XP.botDraw, loss: XP.botLoss };
const MIN_MOVES_FOR_LOSS_XP = 5;

type Mode = 'bot' | 'local';
type Side = 'w' | 'b' | 'random';
type Setup = { mode: Mode; color: 'w' | 'b'; level: number };

function line(status: GameStatus, mine: boolean, mode: Mode, thinking: boolean): string {
  if (status === 'check') return mine ? "You're in check. Get the king out of there." : 'Check. Nice, keep the pressure on.';
  if (mode === 'bot' && thinking) return "Hmm, it's thinking. Me too, honestly.";
  if (mode === 'local') return mine ? "White's turn. Tap a piece." : "Black's turn. Take your time, I'm not going anywhere.";
  return mine ? 'Your move. Check for free pieces first.' : 'Their move.';
}

export default function Play() {
  const [setup, setSetup] = useState<Setup | null>(null);
  return setup ? <Game setup={setup} onExit={() => setSetup(null)} /> : <Lobby onStart={setSetup} />;
}

function Lobby({ onStart }: { onStart: (s: Setup) => void }) {
  const top = useTopInset();
  const insets = useSafeAreaInsets();
  const lvl = useLevel();
  const bot = useStore((s) => s.bot);
  const pref = useStore((s) => s.settings.botPreference);
  const [side, setSide] = useState<Side>('w');
  const level = botLevelFor(lvl.level, bot.form, pref);
  const opp = botFor(level);
  const start = (mode: Mode) => {
    const color = side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : side;
    onStart({ mode, color: mode === 'local' ? 'w' : color, level });
  };
  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.lobby, { paddingTop: top, paddingBottom: insets.bottom + 24 }]}>
      <View style={s.topRow}>
        <PressableScale onPress={() => leave('/')} style={[ui.button, ui.secondary, s.small]}>
          <Text style={ui.buttonText}>BACK</Text>
        </PressableScale>
      </View>
      <Text style={ui.h1}>Play the computer</Text>
      <View style={[ui.card, s.opp]}>
        <Text style={ui.eyebrow}>YOUR OPPONENT</Text>
        <Text style={s.oppName}>{opp.name}</Text>
        <Text style={ui.muted}>
          Level {opp.level} of 10, about {opp.rating} rating
        </Text>
        <Text style={ui.body}>{opp.line}</Text>
        <Text style={[ui.muted, { marginTop: 6 }]}>
          Picked from your level{pref ? ` and your ${pref > 0 ? 'Harder' : 'Easier'} setting` : ''}. Two wins in a row make it tougher, two losses make it gentler.
        </Text>
      </View>
      <Text style={ui.eyebrow}>PLAY AS</Text>
      <View style={s.row}>
        {(['w', 'b', 'random'] as Side[]).map((c) => (
          <PressableScale
            key={c}
            onPress={() => setSide(c)}
            containerStyle={{ flex: 1 }}
            style={[ui.button, side === c ? s.chosen : ui.secondary]}
          >
            <Text style={[ui.buttonText, side === c && { color: colors.ink }]}>{c === 'w' ? 'WHITE' : c === 'b' ? 'BLACK' : 'RANDOM'}</Text>
          </PressableScale>
        ))}
      </View>
      <PressableScale onPress={() => start('bot')} style={[ui.button, ui.primary]}>
        <Text style={[ui.buttonText, { color: colors.ink }]}>START GAME</Text>
      </PressableScale>
      <PressableScale onPress={() => start('local')} style={[ui.button, ui.secondary]}>
        <Text style={ui.buttonText}>PASS AND PLAY ON THIS PHONE</Text>
      </PressableScale>
      {bot.wins + bot.losses + bot.draws > 0 ? (
        <Text style={[ui.muted, { textAlign: 'center' }]}>
          Record vs computer: {bot.wins} W, {bot.losses} L, {bot.draws} D
        </Text>
      ) : null}
    </ScrollView>
  );
}

function Game({ setup, onExit }: { setup: Setup; onExit: () => void }) {
  const { width } = useWindowDimensions();
  const top = useTopInset();
  const insets = useSafeAreaInsets();
  const coords = useStore((s) => s.settings.showCoords);
  const promotion = useStore((s) => s.settings.promotion);
  const profile = useStore((s) => s.profile);
  const w = Math.min(width - 32, 520);
  const bot = botFor(setup.level);
  const vsBot = setup.mode === 'bot';
  const [thinking, setThinking] = useState(false);
  const [result, setResult] = useState<{ result: GameResult; why: string; xp: number } | null>(null);
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
    },
    [],
  );

  const end = (res: GameResult, why: string) => {
    const moves = Math.ceil(game.history().length / 2);
    const xp = vsBot ? (res === 'loss' && moves < MIN_MOVES_FOR_LOSS_XP ? 0 : BOT_XP[res]) : 0;
    if (vsBot) recordGame({ botLevel: setup.level, color: setup.color, result: res, moves }, xp);
    setResult({ result: res, why, xp });
  };

  const judge = () => {
    if (!game.isGameOver()) return false;
    const winner = game.winner();
    if (!vsBot) setResult({ result: 'draw', why: winner ? `${winner === 'w' ? 'White' : 'Black'} wins by checkmate.` : 'Draw.', xp: 0 });
    else if (winner) end(winner === setup.color ? 'win' : 'loss', 'by checkmate');
    else end('draw', game.status === 'stalemate' ? 'by stalemate' : 'by draw rules');
    return true;
  };

  const botMove = () => {
    setThinking(true);
    void chooseMoveAsync(game.liveFen(), setup.level).then((uci) => {
      if (!alive.current) return;
      if (uci) game.playUci(uci);
      setThinking(false);
      judge();
    });
  };

  const game = useChessGame(undefined, {
    player: vsBot ? setup.color : 'both',
    locked: thinking || !!result,
    promotion,
    onMove: () => {
      if (judge()) return;
      if (vsBot) botMove();
    },
  });

  // The computer opens when you play Black.
  useEffect(() => {
    if (vsBot && setup.color === 'b') botMove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resign = () => {
    if (result) return;
    if (vsBot) end('loss', 'by resignation');
    else setResult({ result: 'draw', why: `${game.turn === 'w' ? 'White' : 'Black'} resigned.`, xp: 0 });
  };

  const mine = vsBot ? game.turn === setup.color : game.turn === 'w';
  const title = !result ? '' : !vsBot ? 'Game over' : result.result === 'win' ? 'You won' : result.result === 'loss' ? 'You lost' : 'Draw';

  return (
    <View style={[s.screen, { paddingTop: top }]}>
      <View style={s.topBar}>
        {!result ? (
          <>
            <PressableScale onPress={resign} style={[ui.button, ui.secondary, s.mini]}>
              <Text style={s.miniText}>RESIGN</Text>
            </PressableScale>
            <PressableScale onPress={onExit} style={[ui.button, ui.secondary, s.mini]}>
              <Text style={s.miniText}>LEAVE</Text>
            </PressableScale>
          </>
        ) : null}
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.gameBody, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[s.game, { width: w }]}>
          {!result ? (
            <HermSays text={line(game.status, mine, setup.mode, thinking)} face={game.status === 'check' ? 'worried' : 'happy'} size={52} />
          ) : null}
          <View style={s.player}>
            <Text style={ui.h2}>{vsBot ? bot.name : setup.color === 'w' ? 'Black' : 'White'}</Text>
            <Text style={ui.muted}>{vsBot ? (thinking ? 'Thinking...' : `${bot.rating}`) : ''}</Text>
          </View>
          <Board game={game} orientation={vsBot ? setup.color : 'w'} showCoords={coords} />
          <View style={s.player}>
            {vsBot ? (
              <View style={s.me}>
                <Avatar index={profile.avatar} size={34} />
                <Text style={ui.h2} numberOfLines={1}>{profile.name}</Text>
              </View>
            ) : (
              <Text style={ui.h2}>White</Text>
            )}
            <Text style={ui.muted}>{vsBot ? (setup.color === 'w' ? 'White' : 'Black') : ''}</Text>
          </View>

          {result ? (
            <View style={[ui.card, s.result]}>
              <Text style={ui.h1}>{title}</Text>
              <Text style={ui.body}>{vsBot ? `${result.why[0].toUpperCase()}${result.why.slice(1)}.` : result.why}</Text>
              {vsBot ? <Text style={ui.muted}>+{result.xp} XP</Text> : null}
              <View style={s.row}>
                <PressableScale onPress={onExit} containerStyle={{ flex: 1 }} style={[ui.button, ui.primary]}>
                  <Text style={[ui.buttonText, { color: colors.ink }]}>NEW GAME</Text>
                </PressableScale>
                <PressableScale onPress={() => leave('/')} containerStyle={{ flex: 1 }} style={[ui.button, ui.secondary]}>
                  <Text style={ui.buttonText}>DONE</Text>
                </PressableScale>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  lobby: { paddingHorizontal: 16, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  topRow: { flexDirection: 'row' },
  small: { paddingVertical: 10, paddingHorizontal: 16 },
  topBar: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 8, minHeight: 48 },
  mini: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12 },
  miniText: { color: colors.parchment, fontSize: 12, letterSpacing: 0.8 },
  opp: { gap: 4 },
  oppName: { color: colors.amber, fontSize: 28, lineHeight: 34 },
  row: { flexDirection: 'row', gap: 10 },
  chosen: { backgroundColor: colors.amber, borderBottomColor: '#C98A10' },
  gameBody: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  game: { gap: 12 },
  player: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  me: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  result: { gap: 8 },
});
