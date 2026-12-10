import type { Unit } from '../types';

export const unit01: Unit = {
  id: 'unit-01',
  section: 1,
  index: 1,
  title: 'Meet the pieces',
  testLessonId: 'u1-test',
  lessons: [
    {
      id: 'u1-l1',
      title: 'How the rook moves',
      exercises: [
        {
          id: 'u1-l1-e1',
          kind: 'moveToSquare',
          fen: '8/8/8/8/8/8/8/R3K2k w - - 0 1',
          prompt: 'Slide the rook to the far end of the first rank.',
          correctMoves: ['Rd1', 'Rc1', 'Rb1'],
          hint: 'Rooks go in straight lines, as far as the road is clear.',
          hermSays: 'Rooks love straight lines. No detours, no excuses.',
        },
      ],
    },
  ],
};
