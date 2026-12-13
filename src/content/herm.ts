import { pick } from '@/i18n';

export type HermStage = {
  id: string;
  name: string;
  minLevel: number;
  blurb: string;
};

export const hermStages: HermStage[] = [
  { id: 'pawn', name: 'Pawn', minLevel: 1, blurb: 'Tiny, hopeful, one square at a time.' },
  { id: 'squire', name: 'Squire', minLevel: 5, blurb: 'Carries the banner and a lot of opinions.' },
  { id: 'knight', name: 'Knight', minLevel: 12, blurb: 'Jumps over problems. Mostly on purpose.' },
  { id: 'champion', name: 'Champion', minLevel: 25, blurb: 'Armor shiny, confidence shinier.' },
  { id: 'sovereign', name: 'Sovereign', minLevel: 45, blurb: 'Promotion nearly achieved. Still loves snacks.' },
];

export const hermesBadge = {
  id: 'hermes',
  name: 'Hermes',
  blurb: 'Promotion achieved. No more levels, only glory.',
} as const;

export function hermStageForLevel(level: number | null): HermStage {
  if (level === null) return hermStages[hermStages.length - 1];
  let current = hermStages[0];
  for (const s of hermStages) {
    if (level >= s.minLevel) current = s;
  }
  return current;
}

export type HermLineKey = 'welcome' | 'correct' | 'wrong' | 'streak' | 'levelUp' | 'hermes';

// Herm talks loose: contractions, no greetings. The lines live in src/i18n so they follow the chosen language.
export function hermLine(key: HermLineKey): string {
  return pick(`herm.${key}`);
}
