export type HermStage = {
  id: string;
  name: string;
  minLevel: number;
  blurb: string;
};

export const hermStages: HermStage[] = [
  { id: 'pawn', name: 'Pawn', minLevel: 1, blurb: 'Tiny, hopeful, one square at a time.' },
  { id: 'squire', name: 'Squire', minLevel: 5, blurb: 'Carries the banner and a lot of opinions.' },
  { id: 'knight', name: 'Knight', minLevel: 10, blurb: 'Jumps over problems. Mostly on purpose.' },
  { id: 'champion', name: 'Champion', minLevel: 20, blurb: 'Armor shiny, confidence shinier.' },
  { id: 'sovereign', name: 'Sovereign', minLevel: 35, blurb: 'Promotion achieved. Still loves snacks.' },
];

export function hermStageForLevel(level: number): HermStage {
  let current = hermStages[0];
  for (const s of hermStages) {
    if (level >= s.minLevel) current = s;
  }
  return current;
}

const lines = {
  welcome: [
    'Hi, I am Herm! Small pawn, big plans. Ready to learn some chess?',
    'You showed up! I was about to start talking to the rooks.',
  ],
  correct: [
    'Nice move! I felt that in my tiny pawn heart.',
    'Correct! Somewhere a bishop is jealous.',
  ],
  wrong: [
    'Oof. Not quite. Even knights take the long way sometimes.',
    'Close! Try again, I believe in you.',
  ],
  streak: [
    'Day after day, square by square. That is how promotions happen.',
  ],
  levelUp: [
    'I feel different... am I glowing? I am glowing!',
  ],
} as const;

export type HermLineKey = keyof typeof lines;

export function hermLine(key: HermLineKey): string {
  const pool = lines[key];
  return pool[Math.floor(Math.random() * pool.length)];
}
