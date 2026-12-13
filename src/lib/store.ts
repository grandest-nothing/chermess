import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { XP } from '@/config/xp';

// One small app-wide store, saved on the device (localStorage on web, AsyncStorage on phones).
// When accounts go live, the same shape syncs to the backend; see docs/ACCOUNTS.md.

export type Provider = 'apple' | 'google' | 'instagram';
export type LinkedAccount = { provider: Provider; id: string; email?: string; name?: string; linkedAt: string };
export type GameResult = 'win' | 'loss' | 'draw';
export type GameRecord = { at: string; botLevel: number; color: 'w' | 'b'; result: GameResult; moves: number };
export type LossKind = 'test' | 'puzzle' | 'pvp';

// Replaying a lesson pays a shrinking share of its XP, and only 3 replays a day pay at all.
export const REPLAYS_PER_DAY = 3;
export const REPLAY_FACTORS = [0.5, 0.3, 0.15];

export type State = {
  version: 1;
  hydrated: boolean;
  profile: { name: string; avatar: number; createdAt: string };
  accounts: LinkedAccount[];
  xp: number;
  // XP earned since Monday, for the weekly scoreboard.
  week: { key: string; xp: number };
  // XP won in player-versus-player games this month, for the monthly PvP scoreboard.
  pvp: { month: string; xp: number };
  completed: number[];
  // Best score per node, 0-100.
  scores: Record<string, number>;
  streak: { count: number; lastDay: string | null };
  activeDays: string[];
  daily: { day: string; lessons: number; replays: number };
  goalTarget: number;
  solvedPuzzles: string[];
  bot: { form: number; run: number; wins: number; losses: number; draws: number; games: GameRecord[] };
  // Lost unit tests, abandoned puzzles and forfeited PvP games. Leaving one of these early counts as a loss.
  stats: { testLosses: number; puzzleLosses: number; pvpLosses: number };
  settings: {
    sound: boolean;
    clicks: boolean;
    botPreference: number;
    showCoords: boolean;
    promotion: 'queen' | 'choose';
    // 'auto' follows the phone or browser language (Portuguese or English).
    language: 'auto' | 'en' | 'pt';
  };
};

const KEY = 'chermess.state.v1';

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const weekKey = (d = new Date()) => {
  const m = new Date(d);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return dayKey(m);
};

const yesterdayKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
};

function initial(): State {
  return {
    version: 1,
    hydrated: false,
    profile: { name: 'Player', avatar: 0, createdAt: new Date().toISOString() },
    accounts: [],
    xp: 0,
    week: { key: weekKey(), xp: 0 },
    pvp: { month: monthKey(), xp: 0 },
    completed: [],
    scores: {},
    streak: { count: 0, lastDay: null },
    activeDays: [],
    daily: { day: dayKey(), lessons: 0, replays: 0 },
    goalTarget: 3,
    solvedPuzzles: [],
    bot: { form: 0, run: 0, wins: 0, losses: 0, draws: 0, games: [] },
    stats: { testLosses: 0, puzzleLosses: 0, pvpLosses: 0 },
    settings: { sound: true, clicks: true, botPreference: 0, showCoords: true, promotion: 'queen', language: 'auto' },
  };
}

let state: State = initial();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function emit() {
  for (const l of listeners) l();
}

function persist() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const { hydrated: _h, ...rest } = state;
    void AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
  }, 150);
}

export function getState(): State {
  return state;
}

export function setState(update: (s: State) => State) {
  state = update(state);
  emit();
  persist();
}

// Passing a test means you know everything before it. Every lesson and test before this node that is not
// done yet counts as done, and pays its normal first-time XP.
function skippedBelow(s: State, node: number): { nodes: number[]; xp: number } {
  const nodes: number[] = [];
  let xp = 0;
  for (let g = 0; g < node; g++) {
    if (s.completed.includes(g)) continue;
    nodes.push(g);
    xp += g % 10 === 9 ? XP.test : XP.lesson;
  }
  return { nodes, xp };
}

export async function hydrate() {
  if (state.hydrated) return;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<State>;
      const base = initial();
      state = {
        ...base,
        ...saved,
        profile: { ...base.profile, ...saved.profile },
        streak: { ...base.streak, ...saved.streak },
        bot: { ...base.bot, ...saved.bot },
        week: { ...base.week, ...saved.week },
        pvp: { ...base.pvp, ...saved.pvp },
        daily: { ...base.daily, ...saved.daily },
        stats: { ...base.stats, ...saved.stats },
        settings: { ...base.settings, ...saved.settings },
        hydrated: true,
      };
    } else state = { ...state, hydrated: true };
  } catch {
    state = { ...state, hydrated: true };
  }
  // A missed day breaks the streak.
  if (state.streak.lastDay && state.streak.lastDay !== dayKey() && state.streak.lastDay !== yesterdayKey()) {
    state = { ...state, streak: { count: 0, lastDay: state.streak.lastDay } };
  }
  if (state.week.key !== weekKey()) state = { ...state, week: { key: weekKey(), xp: 0 } };
  if (state.pvp.month !== monthKey()) state = { ...state, pvp: { month: monthKey(), xp: 0 } };
  if (state.daily.day !== dayKey()) state = { ...state, daily: { day: dayKey(), lessons: 0, replays: 0 } };
  // Progress saved before this rule existed: finish everything behind the furthest passed test, once.
  const passedTests = state.completed.filter((g) => g % 10 === 9);
  if (passedTests.length) {
    const { nodes, xp } = skippedBelow(state, Math.max(...passedTests));
    if (nodes.length) {
      state = { ...state, completed: [...state.completed, ...nodes], ...gain(state, xp) };
      persist();
    }
  }
  emit();
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(state));
}

// ---- actions ----

function touchDay(s: State): State {
  const today = dayKey();
  const streak =
    s.streak.lastDay === today
      ? s.streak
      : { count: s.streak.lastDay === yesterdayKey() ? s.streak.count + 1 : 1, lastDay: today };
  const activeDays = s.activeDays.includes(today) ? s.activeDays : [...s.activeDays, today].slice(-60);
  const daily = s.daily.day === today ? s.daily : { day: today, lessons: 0, replays: 0 };
  return { ...s, streak, activeDays, daily };
}

function gain(s: State, amount: number): Pick<State, 'xp' | 'week'> {
  const key = weekKey();
  const week = s.week.key === key ? s.week : { key, xp: 0 };
  return { xp: Math.max(0, s.xp + amount), week: { key, xp: Math.max(0, week.xp + amount) } };
}

export function addXp(amount: number) {
  setState((s) => ({ ...s, ...gain(s, amount) }));
}

// XP from player-versus-player games. It counts toward your total and the monthly PvP board, not the weekly board.
export function addPvpXp(amount: number) {
  setState((s) => {
    const month = monthKey();
    const pvp = s.pvp.month === month ? s.pvp : { month, xp: 0 };
    return { ...s, xp: Math.max(0, s.xp + amount), pvp: { month, xp: Math.max(0, pvp.xp + amount) } };
  });
}

// Counts a loss for a unit test, a puzzle or a PvP game. Leaving one of these early is a loss too.
// A loss never counts as an active day, so it can't extend your streak.
export function recordLoss(kind: LossKind) {
  setState((s) => {
    const key = kind === 'test' ? 'testLosses' : kind === 'puzzle' ? 'puzzleLosses' : 'pvpLosses';
    return { ...s, stats: { ...s.stats, [key]: s.stats[key] + 1 } };
  });
}

export function replaysUsedToday(): number {
  return state.daily.day === dayKey() ? (state.daily.replays ?? 0) : 0;
}

// Marks a lesson or test node as done. The first finish pays full XP. Replays pay a shrinking share
// (50%, 30%, 15%) and only the first 3 replays each day pay; after that a replay gives no XP.
// Replays always keep the best score.
// Passing a test for the first time also completes every lesson and test before it and pays their XP.
// The returned xp is the total, including that bonus.
export function completeNode(node: number, score: number, xp: number): { firstTime: boolean; xp: number; replaysLeft: number; skipped: number; bonus: number } {
  const firstTime = !state.completed.includes(node);
  const used = replaysUsedToday();
  const paid = firstTime ? xp : used < REPLAYS_PER_DAY ? Math.round(xp * REPLAY_FACTORS[used]) : 0;
  const usedAfter = !firstTime && paid > 0 ? used + 1 : used;
  const skip = firstTime && node % 10 === 9 ? skippedBelow(state, node) : { nodes: [] as number[], xp: 0 };
  setState((s) => {
    const t = touchDay(s);
    const key = String(node);
    return {
      ...t,
      completed: firstTime ? [...t.completed, node, ...skip.nodes.filter((g) => !t.completed.includes(g))] : t.completed,
      scores: { ...t.scores, [key]: Math.max(t.scores[key] ?? 0, score) },
      ...gain(t, paid + skip.xp),
      daily: { ...t.daily, lessons: t.daily.lessons + (firstTime || paid > 0 ? 1 : 0), replays: usedAfter },
    };
  });
  return { firstTime, xp: paid + skip.xp, replaysLeft: Math.max(0, REPLAYS_PER_DAY - usedAfter), skipped: skip.nodes.length, bonus: skip.xp };
}

export function solvePuzzle(id: string, xp: number): { firstTime: boolean } {
  const firstTime = !state.solvedPuzzles.includes(id);
  setState((s) => {
    const t = touchDay(s);
    return { ...t, solvedPuzzles: firstTime ? [...t.solvedPuzzles, id] : t.solvedPuzzles, ...gain(t, firstTime ? xp : 0) };
  });
  return { firstTime };
}

// Two results the same way in a row move the computer one step: wins make it stronger, losses make it gentler.
export function recordGame(rec: Omit<GameRecord, 'at'>, xp: number) {
  setState((s) => {
    const t = touchDay(s);
    const b = { ...t.bot };
    if (rec.result === 'win') b.wins++;
    else if (rec.result === 'loss') b.losses++;
    else b.draws++;
    if (rec.result === 'draw') b.run = 0;
    else {
      const dir = rec.result === 'win' ? 1 : -1;
      b.run = Math.sign(b.run) === dir ? b.run + dir : dir;
      if (Math.abs(b.run) >= 2) {
        b.form = Math.max(-2, Math.min(3, b.form + dir));
        b.run = 0;
      }
    }
    b.games = [{ ...rec, at: new Date().toISOString() }, ...b.games].slice(0, 30);
    return { ...t, bot: b, ...gain(t, xp) };
  });
}

export function setProfileName(name: string) {
  setState((s) => ({ ...s, profile: { ...s.profile, name: name.trim().slice(0, 24) || 'Player' } }));
}

export function setAvatar(avatar: number) {
  setState((s) => ({ ...s, profile: { ...s.profile, avatar } }));
}

export function setSetting<K extends keyof State['settings']>(key: K, value: State['settings'][K]) {
  setState((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
}

export function setGoalTarget(n: number) {
  setState((s) => ({ ...s, goalTarget: Math.max(1, Math.min(10, n)) }));
}

export function linkAccount(acc: LinkedAccount) {
  setState((s) => ({ ...s, accounts: [...s.accounts.filter((a) => a.provider !== acc.provider), acc] }));
}

export function unlinkAccount(provider: Provider) {
  setState((s) => ({ ...s, accounts: s.accounts.filter((a) => a.provider !== provider) }));
}

// Clears learning progress but keeps the profile, settings and linked accounts.
export function resetProgress() {
  setState((s) => {
    const base = initial();
    return { ...base, hydrated: true, profile: s.profile, settings: s.settings, accounts: s.accounts };
  });
}

// Removes everything stored on this device. With a backend this also deletes the server account.
export async function deleteEverything() {
  state = { ...initial(), hydrated: true };
  emit();
  await AsyncStorage.removeItem(KEY).catch(() => {});
}
