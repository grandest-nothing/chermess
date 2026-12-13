export const MAX_LEVEL = 75;
export const BASE_STEP = 1000;
export const GROWTH = 1.02;
export const PVP_LOSS_MIN_LEVEL = 10;

// All XP values are 10 times the old ones, so the level pace stays exactly the same.
export const XP = {
  lesson: 60,
  test: 1000,
  pvpDraw: 100,
  botWin: 100,
  botDraw: 40,
  botLoss: 15,
} as const;

export function xpForStep(level: number): number {
  return Math.round(BASE_STEP * Math.pow(GROWTH, level - 1));
}

export function totalXpForLevel(level: number): number {
  let total = 0;
  for (let n = 1; n < level; n++) total += xpForStep(n);
  return total;
}

export const HERMES_XP = totalXpForLevel(MAX_LEVEL);

export type Progress = {
  level: number | null;
  hermes: boolean;
  xpIntoLevel: number;
  xpForNext: number;
};

export function levelFromXp(xp: number): Progress {
  let level = 1;
  let total = 0;
  while (level < MAX_LEVEL) {
    const step = xpForStep(level);
    if (xp < total + step) {
      return { level, hermes: false, xpIntoLevel: xp - total, xpForNext: step };
    }
    total += step;
    level++;
  }
  return { level: null, hermes: true, xpIntoLevel: xp - total, xpForNext: 0 };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export type PvpResult = 'win' | 'loss' | 'draw';

export function pvpXpDelta(result: PvpResult, myRating: number, oppRating: number): number {
  const gap = oppRating - myRating;
  if (result === 'win') return clamp(Math.round(800 + gap), 400, 1200);
  if (result === 'draw') return XP.pvpDraw;
  return -clamp(Math.round(500 - gap), 200, 800);
}

export function applyPvpResult(xp: number, result: PvpResult, myRating: number, oppRating: number): number {
  const progress = levelFromXp(xp);
  let delta = pvpXpDelta(result, myRating, oppRating);
  if (delta < 0 && progress.level !== null && progress.level < PVP_LOSS_MIN_LEVEL) delta = 0;
  const floor = progress.level === null ? HERMES_XP : totalXpForLevel(progress.level);
  return Math.max(floor, xp + delta);
}
