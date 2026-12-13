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

// Herm talks loose: contractions, no greetings.
const lines = {
  welcome: [
    "Look who's back! I was about to start talking to the rooks.",
    "Pawns don't promote themselves. Let's go get that back rank.",
    "I've been practicing my knight jumps. Wanna see?",
    "I saved you a good square. Come on, let's play.",
    "Small pawn, big plans. You in?",
  ],
  correct: [
    'Nice move! I felt that in my tiny pawn heart.',
    "That's it! Somewhere a bishop's jealous.",
    "Clean. I'm taking notes.",
  ],
  wrong: [
    "Oof, not quite. Even knights take the long way sometimes.",
    "Close! Go again, I've got your back.",
    "Nope, but that's how we learn. Try it again.",
  ],
  streak: [
    "Day after day, square by square. That's how promotions happen.",
  ],
  levelUp: [
    "Wait, am I glowing? I'm glowing!",
  ],
  hermes: [
    "Level 75! I got the badge! Promotion achieved, and I didn't even cry. Much.",
  ],
} as const;

export type HermLineKey = keyof typeof lines;

export function hermLine(key: HermLineKey): string {
  const pool = lines[key];
  return pool[Math.floor(Math.random() * pool.length)];
}
