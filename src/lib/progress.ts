import { useMemo } from 'react';
import { levelFromXp } from '@/config/xp';
import { useStore } from './store';

export type NodeInfo = { status: 'done' | 'current' | 'locked'; tag?: string };

export const NODES_PER_UNIT = 10;
export const TEST_INDEX = 9;
export const isTestNode = (g: number) => g % NODES_PER_UNIT === TEST_INDEX;

// Rules for the path. Lessons inside a unit open one after another. Every unit test is open from the start,
// so a confident player can test out of one unit or several in a row.
// Passing a unit's test opens that unit's lessons for practice, and also every earlier unit, because
// you clearly know that material. It also opens the next unit.
export function makeProgress(completed: readonly number[]) {
  const done = new Set(completed);
  const isDone = (g: number) => done.has(g);
  const testPassed = (unit: number) => isDone(unit * 10 + TEST_INDEX);
  // True when this unit's test, or the test of any later unit, has been passed.
  const clearedByTest = (unit: number) => {
    for (let u = unit; u < 100; u++) if (testPassed(u)) return true;
    return false;
  };
  const unitUnlocked = (unit: number) => unit === 0 || clearedByTest(unit - 1);
  const lessonsDone = (unit: number) => {
    for (let i = 0; i < 9; i++) if (!isDone(unit * 10 + i)) return false;
    return true;
  };
  const nodeInfo = (g: number): NodeInfo => {
    if (isDone(g)) return { status: 'done' };
    const unit = Math.floor(g / 10);
    const i = g % 10;
    if (i === TEST_INDEX) return { status: 'current', tag: lessonsDone(unit) ? 'TEST' : 'TEST OUT' };
    if (!unitUnlocked(unit)) return { status: 'locked' };
    if (i === 0 || isDone(g - 1)) return { status: 'current', tag: clearedByTest(unit) ? undefined : 'START' };
    // Passing this unit's test, or a later one, opens all its lessons for practice.
    if (clearedByTest(unit)) return { status: 'current' };
    return { status: 'locked' };
  };
  const firstOpenNode = (total = 100) => {
    for (let g = 0; g < total; g++) if (!isTestNode(g) && nodeInfo(g).status === 'current') return g;
    for (let g = 0; g < total; g++) if (nodeInfo(g).status === 'current') return g;
    return 0;
  };
  const canOpen = (g: number) => nodeInfo(g).status !== 'locked';
  return { isDone, unitUnlocked, lessonsDone, nodeInfo, firstOpenNode, canOpen, count: done.size };
}

export type Progress = ReturnType<typeof makeProgress>;

export function useProgress(): Progress {
  const completed = useStore((s) => s.completed);
  return useMemo(() => makeProgress(completed), [completed]);
}

export function useLevel() {
  const xp = useStore((s) => s.xp);
  return useMemo(() => ({ xp, ...levelFromXp(xp) }), [xp]);
}
