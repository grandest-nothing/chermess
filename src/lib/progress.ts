import { demo } from '@/content/demo';

export type NodeInfo = { status: 'done' | 'current' | 'locked'; tag?: string };

const done = new Set(demo.completed);

export const isDone = (g: number) => done.has(g);

// A unit's lessons open when the previous unit's test is passed (unit 1 is always open).
export function unitUnlocked(unit: number): boolean {
  return unit === 0 || isDone(unit * 10 - 1);
}

export function lessonsDone(unit: number): boolean {
  for (let i = 0; i < 9; i++) if (!isDone(unit * 10 + i)) return false;
  return true;
}

// Lessons open one after another. Every unit test is open from the start, so a confident
// player can test out of one unit or several in a row and jump ahead.
export function nodeInfo(g: number): NodeInfo {
  if (isDone(g)) return { status: 'done' };
  const unit = Math.floor(g / 10);
  const i = g % 10;
  if (i === 9) return { status: 'current', tag: lessonsDone(unit) ? 'TEST' : 'TEST OUT' };
  if (!unitUnlocked(unit)) return { status: 'locked' };
  if (i === 0 || isDone(g - 1)) return { status: 'current', tag: 'START' };
  return { status: 'locked' };
}

export function firstOpenNode(total = 100): number {
  for (let g = 0; g < total; g++) {
    if (g % 10 !== 9 && nodeInfo(g).status === 'current') return g;
  }
  for (let g = 0; g < total; g++) if (nodeInfo(g).status === 'current') return g;
  return 0;
}
