// Lesson content is plain data. Every position and answer is checked by `npm run check:lessons`.

// What a correct move has to do. Checked against the position with chess.js, so any move that does the job counts.
export type Goal =
  | { type: 'moves'; uci: string[] } // one of these exact moves, e.g. "e2e4"
  | { type: 'to'; to: string; from?: string } // any move landing on a square (optionally from a square)
  | { type: 'mate' } // any checkmating move
  | { type: 'check' } // any move that gives check
  | { type: 'capture'; on?: string } // any capture, optionally of the piece on a square
  | { type: 'safe'; from: string } // move the piece on `from` to a square where it can't be taken
  | { type: 'castle'; side?: 'k' | 'q' }
  | { type: 'promote' }
  | { type: 'enpassant' };

export type InfoEx = { kind: 'info'; title: string; text: string; fen?: string; marks?: string[] };

export type TapEx = {
  kind: 'tap';
  prompt: string;
  hint: string;
  fen?: string;
  // Correct squares. With `all`, every one must be found; otherwise any one is enough.
  squares?: string[];
  // Shortcut: the squares the piece on this square can move to (all of them must be found).
  targetsOf?: string;
  all?: boolean;
  marks?: string[];
};

export type ChoiceEx = {
  kind: 'choice';
  prompt: string;
  hint: string;
  options: string[];
  answer: number;
  fen?: string;
  marks?: string[];
  // Lets the checker confirm the answer from the position itself.
  verify?: 'status' | { color: string } | { castle: 'k' | 'q' };
};

export type MoveStep = { reply: string; prompt: string; goal: Goal };

export type MoveEx = {
  kind: 'move';
  prompt: string;
  hint: string;
  fen: string;
  goal: Goal;
  // Optional follow-up: the computer answers with `reply`, then the player must meet the next goal.
  then?: MoveStep[];
};

// Play the position out against the computer until checkmate, within a move limit.
export type PlayEx = {
  kind: 'play';
  prompt: string;
  hint: string;
  fen: string;
  botLevel: number;
  maxMoves?: number;
  // 'mate': only checkmate counts. 'result': a win or a draw counts (used for a first full game).
  need?: 'mate' | 'result';
};

export type Exercise = InfoEx | TapEx | ChoiceEx | MoveEx | PlayEx;

export type Lesson = { title: string; exercises: Exercise[] };

export type Unit = {
  title: string;
  lessons: Lesson[]; // 9 lessons
  test: Lesson; // node 10
};
